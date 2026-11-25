#!/usr/bin/env python3
"""
RAFIQ POS — 72-Second 2D Motion Graphics Promo Voiceover Generator
Synthesizes the 9-scene Egyptian Arabic (arz) narration locally via VoiceTuT-TTS,
normalizes audio to -14 LUFS via ffmpeg, and exports promoAudioManifest.json.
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

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "remotion", "public", "vo_promo"))
MANIFEST_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "remotion", "src", "data", "promoAudioManifest.json"))
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(MANIFEST_PATH), exist_ok=True)

# 9-Scene Egyptian Cairene Script (~70-72 seconds total paced for 2D motion graphics)
PROMO_SEGMENTS = {
    "s1_hook": (
        "عندك محل، سوبرماركت، أو صيدلية وبتتعب كل يوم في الحسابات والزحمة؟"
    ),
    "s2_problem": (
        "كفاية حسابات بالورقة والقلم، وأصناف بتتوه، وعجز آخر اليوم مش عارف سببه."
    ),
    "s3_reveal": (
        "الحل مع نظام رفيق بي أو إس، برنامج الكاشير والإدارة الأوفلاين الأسرع والأضمن لمحلك."
    ),
    "s4_core": (
        "بيسرّعلك البيع بالباركود والميزان من غير ما تقلب لغة الكيبورد، "
        "وكمان ينظملك حسابات كل عميل وتعلّق الفاتورة بضغطة واحدة."
    ),
    "s5_signature": (
        "رفيق شغال بدون نت مية في المية، وبيحمي فواتيرك لو الكهرباء قطعت فجأة، "
        "ومجهّز بالكامل للسوبرماركت، الصيدلية، المطعم، ومحلات الملابس."
    ),
    "s6_finance": (
        "وبتقفل يوميتك بتقرير Z-Report يطابق الكاش والفيزا وإنستاباي بالمليم، "
        "مع متابعة المصروفات وصلاحيات الموظفين."
    ),
    "s7_mobile": (
        "وتقدر كمان تتابع مبيعاتك وأرباحك وتستقبل طلبات متجرك الأونلاين من الموبايل في أي وقت."
    ),
    "s8_scale": (
        "يعني سواء عندك محل صغير أو هايبر ماركت كبير وفروع، رفيق مصمم يكبر معاك."
    ),
    "s9_cta": (
        "طوّر محلك مع رفيق وكفاية ورق. تواصل معانا دلوقتي واطلب تجربتك المجانية."
    ),
}

# Minimum frames per scene to match the 72s target pacing even if TTS reads slightly faster
MIN_FRAMES = {
    "s1_hook": 165,      # 5.5s (0:00 - 0:05)
    "s2_problem": 180,   # 6.0s (0:06 - 0:11)
    "s3_reveal": 195,    # 6.5s (0:12 - 0:18)
    "s4_core": 315,      # 10.5s (0:19 - 0:29)
    "s5_signature": 450, # 15.0s (0:30 - 0:45)
    "s6_finance": 210,   # 7.0s (0:46 - 0:52)
    "s7_mobile": 225,    # 7.5s (0:53 - 1:00)
    "s8_scale": 180,     # 6.0s (1:01 - 1:06)
    "s9_cta": 180,       # 6.0s (1:07 - 1:12)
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
    force = "--force" in sys.argv[1:]
    snap = find_snapshot_dir()
    print(f"🎙️ Loading VoiceTuT-TTS from: {snap}", flush=True)

    from voicetut_tts import VoiceTutTTS
    tts = VoiceTutTTS.from_pretrained(snap, device="cpu", dtype="float32")
    tts.add_lexicon({
        "رفيق": "رَفِيقْ",
        "بي أو إس": "بِي أُو إِسْ",
        "باركود": "بَارْكُودْ",
        "كاشير": "كَاشِيرْ",
        "أوفلاين": "أُوفْلَايْنْ",
        "فيزا": "فِيزَا",
        "إنستاباي": "إِنِسْتَابَاي",
        "سوبرماركت": "سُوبَرْمَارْكِتْ",
        "هايبر ماركت": "هَايْبَرْ مَارْكِتْ",
        "أونلاين": "أُونْلَايْنْ",
        "موبايل": "مُوبَايِلْ",
        "Z-Report": "زِدْ رِيبُورْتْ",
        "طوّر": "طَوَّرْ",
    })

    speaker = os.environ.get("VOICETUT_SPEAKER", "Mohammed")
    manifest = {}

    for key, text in PROMO_SEGMENTS.items():
        mp3_path = os.path.join(OUT_DIR, f"{key}.mp3")
        raw_wav = os.path.join(OUT_DIR, f"_raw_{key}.wav")

        if not force and os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 8000:
            dur = get_audio_duration(mp3_path)
            frames = max(MIN_FRAMES[key], math.ceil(dur * 30) + 28)
            manifest[key] = {
                "durationSec": round(dur, 2),
                "frames": frames,
                "file": f"vo_promo/{key}.mp3",
            }
            print(f"  ⏭️ Cached: {key}.mp3 ({dur:.2f}s -> {frames}f)", flush=True)
            continue

        print(f"  🎙️ Synthesizing {key} ({speaker})...", flush=True)
        tts.synthesize(
            text=text,
            speaker=speaker,
            language="arz",
            output=raw_wav,
            speed=1.02,
            num_step=14,
            guidance_scale=2.1,
            normalize=True,
        )

        subprocess.run([
            FFMPEG_EXE, "-y", "-i", raw_wav,
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=6,apad=pad_dur=0.18",
            "-c:a", "libmp3lame", "-b:a", "192k",
            mp3_path,
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        if os.path.exists(raw_wav):
            os.remove(raw_wav)

        dur = get_audio_duration(mp3_path)
        frames = max(MIN_FRAMES[key], math.ceil(dur * 30) + 28)
        manifest[key] = {
            "durationSec": round(dur, 2),
            "frames": frames,
            "file": f"vo_promo/{key}.mp3",
        }
        print(f"     ✅ Ready: {key}.mp3 ({dur:.2f}s -> {frames}f)", flush=True)

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    total_frames = sum(v["frames"] for v in manifest.values())
    print(f"\n✨ Saved {MANIFEST_PATH} | Raw sum: {total_frames}f (~{total_frames/30:.1f}s)", flush=True)


if __name__ == "__main__":
    main()
