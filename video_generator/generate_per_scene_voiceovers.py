import os
import re
import json
import asyncio
import subprocess
import imageio_ffmpeg
import edge_tts

FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
OUT_DIR = os.path.abspath("video_generator/remotion/public/vo_scenes")
MANIFEST_PATH = os.path.abspath("video_generator/remotion/src/data/audioManifest.json")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(MANIFEST_PATH), exist_ok=True)

VOICE = "ar-EG-ShakirNeural"
FALLBACK_VOICE = "ar-EG-SalmaNeural"

SEGMENTS = {
    # 1. Supermarket 1
    "sm1_hook": "الكاشير بيعطل الزباين في وقت الذروة؟",
    "sm1_s1": "اضرب الباركود، الصنف ينزل في السلة فوراً وبدون ما تقلب لغة الكيبورد.",
    "sm1_s2": "وقراءة مباشرة لأوزان الجبن واللحوم بالمليم، مع كاش وإيصال في ثانية.",
    "sm1_outro": "رفيق بيه أو إس، أسرع كاشير في مصر. اطلب نسختك دلوقتي.",

    # 2. Supermarket 2
    "sm2_hook": "زبون نسي محفظته والطابور واقف وراه؟",
    "sm2_s1": "بضغطة إف ستة، علق الفاتورة في ثانية واخدم العميل اللي بعده.",
    "sm2_s2": "وشغال أوفلاين مية في المية بدون إنترنت وحماية كاملة ضد قطع الكهرباء.",
    "sm2_outro": "ثبات وسرعة مدى الحياة. اطلب نسختك التجريبية الآن.",

    # 3. Restaurant 1
    "rs1_hook": "أوردرات الصالة بتلخبطك وحسابات الترابيزات بتوه؟",
    "rs1_s1": "شاشة طاولات تفاعلية حية، تابع كل ترابيزة وعدد الضيوف والويتر بلحظة.",
    "rs1_s2": "انقل الزبون، ادمج الترابيزات، أو استدعي الحساب للكاشير بلمسة واحدة.",
    "rs1_outro": "نظم مطعمك أو كافيهك باحتراف مع رفيق. اطلب نسختك الآن.",

    # 4. Restaurant 2
    "rs2_hook": "أوردر المطبخ بينزل غلط أو الطيارين حساباتهم تايهة؟",
    "rs2_s1": "إضافات وملاحظات دقيقة لكل وجبة: جبنة زيادة، بدون بصل، وتطبع للمطبخ فوراً.",
    "rs2_s2": "وإدارة كاملة للديليفري والطيارين وتيك أواي الصالة في شاشة واحدة.",
    "rs2_outro": "رفيق بيه أو إس للمطاعم والكافيهات. جربه في مطعمك دلوقتي.",

    # 5. Pharmacy 1
    "ph1_hook": "الدواء ناقص والعميل هيمشي لصيدلية تانية؟",
    "ph1_s1": "بضغطة إف ثمانية، رفيق بيطلعلك كل البدائل المتوفرة بنفس المادة الفعالة.",
    "ph1_s2": "قارن السعر والرصيد واستبدل الصنف في السلة في أقل من ثانية.",
    "ph1_outro": "ما تخسرش بيعة تاني في صيدليتك مع رفيق. اطلب نسختك الآن.",

    # 6. Pharmacy 2
    "ph2_hook": "روشتة فيها دوايين بيتعارضوا وممكن يضروا المريض؟",
    "ph2_s1": "المحرك السريري في رفيق بيفحص السلة لحظياً وينبهك فوراً باللون الأحمر.",
    "ph2_s2": "بيعرضلك درجة الخطورة والسبب الطبي والبديل الآمن لحماية المريض.",
    "ph2_outro": "أمان سريري ودقة صيدلانية لأول مرة في مصر. اطلب نسختك الآن.",

    # 7. Pharmacy 3
    "ph3_hook": "أدوية بتنتهي صلاحيتها في الرف وبتسببلك خسائر كل شهر؟",
    "ph3_s1": "تتبع ذكي لكل باتش وتاريخ صلاحية مع تنبيهات مبكرة بالألوان للأدوية القريبة.",
    "ph3_s2": "ومرتجع الموزعين وبيع الأشرطة والعلب بدقة تامة بدون رواكد.",
    "ph3_outro": "صفر رواكد وصفر غرامات مع رفيق. اطلب نسختك دلوقتي.",

    # 8. Clothing 1
    "cl1_hook": "بتضيع ساعات في تسجيل كل مقاس ولون كصنف لوحده؟",
    "cl1_s1": "مع مصفوفة الملابس، دخل الموديل مرة واحدة والبرنامج يولد كل المقاسات والألوان.",
    "cl1_s2": "من سمول لحد إكس لارج بكل الألوان وبباركود مستقل لكل قطعة في ثوانٍ.",
    "cl1_outro": "سيستم محلات الملابس والأحذية الأسهل والأسرع. اطلب نسختك الآن.",

    # 9. Clothing 2
    "cl2_hook": "محتاج تطبع تيكت باركود شيك على الهدوم وتجرد المحل بسرعة؟",
    "cl2_s1": "صمم واطبع ستيكر الباركود باسم المحل والسعر والمقاس بضغطة واحدة.",
    "cl2_s2": "واعمل جرد فوري للمخزن بالاسكانر واكتشف أي عجز في دقائق.",
    "cl2_outro": "تحكم كامل في محلك من أول قطعة لآخر قطعة مع رفيق.",

    # 10. Management 1
    "mg1_hook": "الدرج فيه عجز والكاشير بيقولك الحساب مظبوط؟",
    "mg1_s1": "شاشة إقفال الوردية بتطابق الكاش والفيزا وإنستاباي والآجل بالمليم.",
    "mg1_s2": "وتقارير أرباح لحظية وديون العملاء والنسخ الاحتياطي التلقائي المشفر.",
    "mg1_outro": "ترخيص مدى الحياة على أي جهاز ويندوز بدون اشتراك شهري. اطلب نسختك الآن.",
}

def get_audio_duration_sec(mp3_path: str) -> float:
    res = subprocess.run([FFMPEG_EXE, "-i", mp3_path], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", res.stderr)
    if m:
        h, mins, secs = int(m.group(1)), int(m.group(2)), float(m.group(3))
        return round(h * 3600 + mins * 60 + secs, 3)
    return 3.5

async def synth_one(key: str, text: str) -> float:
    out_path = os.path.join(OUT_DIR, f"{key}.mp3")
    if os.path.exists(out_path) and os.path.getsize(out_path) > 2000:
        return get_audio_duration_sec(out_path)
    for voice in (VOICE, FALLBACK_VOICE):
        try:
            comm = edge_tts.Communicate(text, voice=voice, rate="+14%")
            await comm.save(out_path)
            if os.path.exists(out_path) and os.path.getsize(out_path) > 2000:
                return get_audio_duration_sec(out_path)
        except Exception as e:
            print(f"  ⚠️ Retry {key} with fallback ({e})", flush=True)
    raise RuntimeError(f"Failed to synthesize {key}")

async def main():
    print("🎙️ Synthesizing 40 Precision Per-Scene Voiceovers...", flush=True)
    manifest = {}
    for key, text in SEGMENTS.items():
        dur = await synth_one(key, text)
        frames = max(65, int(round((dur + 0.35) * 30)))
        manifest[key] = {"durationSec": dur, "frames": frames, "file": f"vo_scenes/{key}.mp3"}
        print(f"  ✅ {key}: {dur:.2f}s -> {frames} frames", flush=True)
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
    print(f"\n✨ Saved audioManifest.json ({len(manifest)} tracks)!", flush=True)

if __name__ == "__main__":
    asyncio.run(main())
