#!/usr/bin/env python3
"""
RAFIQ POS — Local Natural Egyptian Voiceover Generator (VoiceTuT-TTS)
Generates warm, unhurried, authentic Cairene Egyptian narration per scene
using MohammedAly22/VoiceTuT-TTS locally on disk.
Saves normalized -14 LUFS MP3 tracks to video_generator/remotion/public/vo_egy/
and updates video_generator/remotion/src/data/audioManifestEgy.json.
"""
import os
import re
import sys
import json
import glob
import math
import subprocess
import imageio_ffmpeg
from pydub import AudioSegment

sys.stdout.reconfigure(encoding='utf-8')
sys.stderr.reconfigure(encoding='utf-8')

FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG_EXE) + os.pathsep + os.environ.get("PATH", "")
AudioSegment.converter = FFMPEG_EXE

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "remotion", "public", "vo_egy"))
MANIFEST_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "remotion", "src", "data", "audioManifestEgy.json"))
os.makedirs(OUT_DIR, exist_ok=True)

# Warm, natural, step-by-step Egyptian presenter scripts
SEGMENTS = {
    # 1. Supermarket 1
    "sm1_hook":  "الزحمة واقفة على الكاشير في ساعة الذروة؟ دلوقتي تقدر تنهي طابور السوبرماركت مع نظام رفيق.",
    "sm1_s1":    "ببساطة، اضرب الباركود على طول من غير ما تقلب لغة الكيبورد، وهتلاقي المنتج نزل في الفاتورة بسعره وخصمه في نفس الثانية.",
    "sm1_s2":    "وكمان حساب الميزان بالجرام للجبنة واللحوم، اختار الوزن والنظام يحسبلك الإجمالي بالقرش ويطلعلك الإيصال الحراري فوراً.",

    # 2. Supermarket 2
    "sm2_hook":  "زبون نسي حاجة والطابور واقف وراه؟ ماتمسحش الفاتورة ولا تعطل المحل.",
    "sm2_s1":    "بضغطة F6، بتعلّق الفاتورة بكل أصنافها، وتفتح فاتورة جديدة للزبون اللي بعده في نفس اللحظة.",
    "sm2_s2":    "وبضغطة واحدة بترجع للفاتورة المعلقة كاملة وتكمل حسابها. والنظام كله شغال بدون نت وآمن تماماً لو الكهرباء قطعت.",

    # 3. Restaurant 1
    "rs1_hook":  "حسابات الترابيزات بتوه منك في وقت الزحمة؟ مع رفيق كل الصالة قدام عينك.",
    "rs1_s1":    "من خريطة الصالة التفاعلية، بتشوف كل ترابيزة حالتها إيه بالألوان، الفاضية والمشغولة واللي طبعت الشيك.",
    "rs1_s2":    "وبلمسة واحدة بتستدعي حساب أي ترابيزة أو تنقلها، وتطبع بون المطبخ والبار من غير أي لخبطة.",

    # 4. Restaurant 2
    "rs2_hook":  "أوردر المطبخ نزل غلط أو حساب الطيارين بيتلخبط؟ رفيق بيظبط الصالة والدليفري.",
    "rs2_s1":    "العميل طلب جبنة زيادة أو بدون بصل؟ اختار الإضافات وملاحظات الشيف، وبتطبع واضحة في المطبخ فوراً.",
    "rs2_s2":    "وفي شاشة الدليفري، بتسجل العنوان برقم التليفون، ورسوم المنطقة بتنزل أوتوماتيك، وتقفل عهدة كل طيار بسهولة.",

    # 5. Pharmacy 1
    "ph1_hook":  "الدواء ناقص والعميل هيمشي لصيدلية تانية؟ مع رفيق عمرك ما هتمشّي زبون.",
    "ph1_s1":    "بضغطة F8، محرك البدائل بيطلعلك كل المثائل الموجودة على الرف بنفس المادة الفعالة، ومرتبين بفرق السعر.",
    "ph1_s2":    "اختار المثيل الأنسب وبدّله في الفاتورة بنقرة واحدة، فالسلة تتحدث بالسعر الجديد والعميل يمشي مبسوط.",

    # 6. Pharmacy 2
    "ph2_hook":  "روشتة فيها دوايين بيتعارضوا وممكن يضروا المريض؟ رفيق بيحميك قبل إتمام البيع.",
    "ph2_s1":    "أول ما يتسجل دوايين بينهم تعارض خطير، النظام بيوقّف الصرف فوراً بتحذير أحمر واضح ويشرحلك السبب بالعربي.",
    "ph2_s2":    "وكمان بيقترحلك البديل الآمن بضغطة، أو يوثّق موافقة الصيدلي المشرف برقم سري في سجل المراقبة.",

    # 7. Pharmacy 3
    "ph3_hook":  "أدوية بتنتهي في الرف وبتتحسب عليك خسارة كل شهر؟ رفيق بيراقب الصلاحية بدالك.",
    "ph3_s1":    "من شاشة التشغيلات، بتشوف بألوان واضحة الدفعات المنتهية واللي قربت تنتهي قبل ميعادها بشهور.",
    "ph3_s2":    "والنظام بيصرف التشغيلة الأقرب في الانتهاء أوتوماتيك، ومستحيل يسمح ببيع علبة منتهية على الكاشير.",

    # 8. Clothing 1
    "cl1_hook":  "بتضيع ساعات تسجّل كل مقاس ولون لوحده؟ مع رفيق الموديل كله في شاشة واحدة.",
    "cl1_s1":    "بتكتب اسم القميص أو الحذاء والسعر مرة واحدة، وتختار المقاسات والألوان، والنظام بيبني الجدول والباركود بضغطة.",
    "cl1_s2":    "كل لون ومقاس بياخد باركود ورصيد مستقل، وتقدر تشوف باقي عندك كام قطعة من كل مقاس بدقة.",

    # 9. Clothing 2
    "cl2_hook":  "عاوز تطبع تيكت باركود شيك على الهدوم وتجرد المحل بسرعة؟ رفيق جاهز بكل ده.",
    "cl2_s1":    "بتختار الأصناف وتحدد عدد النسخ على قد رصيد المخزن، وبيشتغل على طابعات الباركود الحرارية أو ورق A4.",
    "cl2_s2":    "وبتشوف معاينة حية لشكل التيكت باسم محلك والسعر والمقاس قبل الطباعة، وتجرد المخزن بالاسكانر في دقايق.",

    # 10. Management
    "mg1_hook":  "الدرج فيه عجز ومش عارف الفرق جاي منين؟ مع رفيق بتقفل يومك وإنت مطمن.",
    "mg1_s1":    "طول اليوم بتابع المبيعات وصافي الأرباح لحظياً، مع فصل كامل بين كاش الدرج والمحافظ والفيزا وإنستاباي.",
    "mg1_s2":    "وآخر اليوم بتعد فلوس الدرج وتقفل الوردية بتقرير آخر اليوم، لو في زيادة أو عجز يبان فوراً ومحدش يقدر يعدله.",

    # Shared crisp Sector Outros
    "outro_sm":  "نظام رفيق، أسرع كاشير للسوبرماركت وشغال بدون نت. كلّمنا دلوقتي واطلب نسختك التجريبية المجانية.",
    "outro_rs":  "نظام رفيق لإدارة المطاعم والكافيهات باحترافية. كلّمنا دلوقتي وجربه مجاناً في مكانك.",
    "outro_ph":  "نظام رفيق، أمان للمريض وحفظ لمبيعات صيدليتك. كلّمنا دلوقتي واطلب تجربتك المجانية.",
    "outro_cl":  "نظام رفيق، أشيك وأسهل سيستم لمحلات الملابس والأحذية. كلّمنا دلوقتي واطلب نسختك المجانية.",
    "outro_mg":  "اطمن على شغلك وفلوسك كل ليلة مع رفيق، شغال بدون نت ومن ويندوز سبعة لإحدى عشر. كلّمنا دلوقتي.",
}


def find_snapshot_dir() -> str:
    pattern = os.path.expanduser("~/.cache/huggingface/hub/models--MohammedAly22--VoiceTuT-TTS/snapshots/*")
    matches = glob.glob(pattern)
    if not matches:
        raise RuntimeError("Local VoiceTuT-TTS snapshot not found!")
    return matches[0]


def get_audio_duration(path: str) -> float:
    res = subprocess.run([FFMPEG_EXE, "-i", path], capture_output=True, text=True).stderr
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", res)
    if not m:
        return 4.5
    return int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])


def main():
    args = sys.argv[1:]
    force = "--force" in args
    only = [a for a in args if a != "--force"]

    snap = find_snapshot_dir()
    print(f"🎙️ Loading local VoiceTuT-TTS from: {snap}", flush=True)

    from voicetut_tts import VoiceTutTTS
    tts = VoiceTutTTS.from_pretrained(snap, device="cpu", dtype="float32")
    tts.add_lexicon({
        "رفيق": "رَفِيقْ",
        "باركود": "بَارْكُودْ",
        "كاشير": "كَاشِيرْ",
        "دليفري": "دِلِيفَرِي",
        "فيزا": "فِيزَا",
        "إنستاباي": "إِنِسْتَابَاي",
        "اسكانر": "إِسْكَانَرْ",
        "تيكت": "تِيكِتْ",
        "كلّمنا": "كَلِّمْنا",
        "F6": "إف ستة",
        "F8": "إف تمانية",
        "A4": "إيه فور",
    })

    manifest = {}
    if os.path.exists(MANIFEST_PATH):
        try:
            with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
                manifest = json.load(f)
        except Exception:
            manifest = {}

    speaker = os.environ.get("VOICETUT_SPEAKER", "Mohammed")

    for key, text in SEGMENTS.items():
        if only and not any(key.startswith(o) for o in only):
            continue

        mp3_path = os.path.join(OUT_DIR, f"{key}.mp3")
        raw_wav = os.path.join(OUT_DIR, f"_raw_{key}.wav")

        if not force and os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 8000:
            dur = get_audio_duration(mp3_path)
            manifest[key] = {
                "durationSec": round(dur, 2),
                "frames": math.ceil(dur * 30) + 26,
                "file": f"vo_egy/{key}.mp3",
            }
            print(f"  ⏭️ Cached: {key}.mp3 ({dur:.2f}s -> {manifest[key]['frames']}f)", flush=True)
            continue

        print(f"  🎙️ Synthesizing {key} ({speaker})...", flush=True)
        tts.synthesize(
            text=text,
            speaker=speaker,
            language="arz",
            output=raw_wav,
            speed=1.0,
            num_step=14,
            guidance_scale=2.1,
            normalize=True,
        )

        subprocess.run([
            FFMPEG_EXE, "-y", "-i", raw_wav,
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=6,apad=pad_dur=0.2",
            "-c:a", "libmp3lame", "-b:a", "192k",
            mp3_path,
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        if os.path.exists(raw_wav):
            os.remove(raw_wav)

        dur = get_audio_duration(mp3_path)
        manifest[key] = {
            "durationSec": round(dur, 2),
            "frames": math.ceil(dur * 30) + 26,
            "file": f"vo_egy/{key}.mp3",
        }
        print(f"     ✅ Ready: {key}.mp3 ({dur:.2f}s -> {manifest[key]['frames']}f)", flush=True)

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"\n✨ Updated Egyptian narration manifest: {MANIFEST_PATH}", flush=True)


if __name__ == "__main__":
    main()
