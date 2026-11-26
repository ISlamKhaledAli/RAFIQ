#!/usr/bin/env python3
"""
RAFIQ POS — Google AI Studio / Gemini TTS Voice Integrator for 72s Promo
Supports:
  1) Processing downloaded Google AI Studio audio clips from:
       video_generator/remotion/public/vo_aistudio/<key>.(wav|mp3|m4a|ogg)
  2) Optional direct generation via Gemini TTS API when GEMINI_API_KEY is set
     (using Voice 'Mako' or 'Enzo' + Egyptian tech YouTuber Style Instructions).

Applies speed adjustment (default 1.05x for crisp TikTok/Reels pacing) + -14 LUFS normalization,
writes MP3 tracks to video_generator/remotion/public/vo_promo/, updates promoAudioManifest.json,
and optionally triggers Remotion render (--render).
"""
import argparse
import base64
import json
import math
import os
import re
import struct
import subprocess
import sys
import urllib.error
import urllib.request
import wave
import imageio_ffmpeg

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
IN_DIR = os.path.join(BASE_DIR, "remotion", "public", "vo_aistudio")
OUT_DIR = os.path.join(BASE_DIR, "remotion", "public", "vo_promo")
MANIFEST_PATH = os.path.join(BASE_DIR, "remotion", "src", "data", "promoAudioManifest.json")
REMOTION_DIR = os.path.join(BASE_DIR, "remotion")

os.makedirs(IN_DIR, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)

STYLE_INSTRUCTIONS = (
    "Perform as an energetic, sharp Egyptian tech YouTuber speaking authentic Cairo Egyptian Arabic. "
    "Fast-paced, confident, crisp pauses at commas and ellipses."
)

# Smart-diacritized Cairo Egyptian scripts with transliterated English words & strategic pauses
SMART_PROMO_SEGMENTS = {
    "s1_hook": "عَنْدَكْ مَحَلّ، سُوبَرْمَارْكِتْ، أَوْ صَيْدَلِيَّة... وِبْتِتْعَبْ كُلِّ يُومْ فِي الحِسَابَاتْ وَالزَّحْمَة؟",
    "s2_problem": "كِفَايَة حِسَابَاتْ بِالوَرَقَة وَالقَلَمْ، وِأَصْنَافْ بِتُّوهْ... وِعَجْزْ آخِرِ اليُومْ مِشْ عَارِفْ سَبَبُه!",
    "s3_reveal": "الحَلّ مَعَ نِظَامْ رَفِيقْ بِي أُو إِسْ... بَرْنَامَجْ الكَاشِيرْ وَالإِدَارَة الأُوفْلَايْنْ، الأَسْرَعْ وَالأَضْمَنْ لِمَحَلَّكْ.",
    "s4_core": (
        "بِيْسَرَّعْلَكْ البَيْعْ بِالبَارْكُودْ وَالمِيزَانْ مِنْ غِيرْ مَا تِقْلِبْ لُغِةِ الكِيبُورْدْ، "
        "وِكَمَانْ يِنَظَّمْلَكْ حِسَابَاتْ كُلِّ عَمِيلْ... وِتْعَلَّقْ الفَاتُورَة بِضَغْطَة وَحْدَة!"
    ),
    "s5_signature": (
        "رَفِيقْ شَغَّالْ بِدُونْ نِتّ مِيَّة فِي المِيَّة، وِبِيِحْمِي فَوَاتِيرَكْ لَوْ الكَهْرَبَا قَطَعَتْ فَجْأَة... "
        "وِمُجَهَّزْ بِالكَامِلْ لِلسُّوبَرْمَارْكِتْ، الصَّيْدَلِيَّة، المَطْعَمْ، وِمَحَلَّاتِ المَلَابِسْ."
    ),
    "s6_finance": (
        "وِبْتِقْفِلْ يُومِيِّتَكْ بِتَقْرِيرْ زِدْ رِيبُورْتْ... يِطَابِقْ الكَاشْ وَالفِيزَا وِإِنِسْتَابَايْ بِالمِلِّيمْ، "
        "مَعَ مُتَابَعِةِ المَصْرُوفَاتْ وِصَلَاحِيَّاتِ المُوَظَّفِينْ."
    ),
    "s7_mobile": (
        "وِتِقْدَرْ كَمَانْ تِتَابِعْ مَبِيعَاتَكْ وِأَرْبَاحَكْ، وِتِسْتَقْبِلْ طَلَبَاتْ مَتْجَرَكْ الأُونْلَايْنْ... "
        "مِنَ المُوبَايِلْ فِي أَيِّ وَقْتْ!"
    ),
    "s8_scale": "يَعْنِي سَوَاء عَنْدَكْ مَحَلّ صُغَيَّرْ... أَوْ هَايْبَرْ مَارْكِتْ كِبِيرْ وِفُرُوعْ، رَفِيقْ مُصَمَّمْ يِكْبَرْ مَعَاكْ!",
    "s9_cta": "طَوَّرْ مَحَلَّكْ مَعَ رَفِيقْ... وِكِفَايَة وَرَقْ! تَوَاصَلْ مَعَانَا دِلْوَقْتِي، وِاطْلُبْ تَجْرِبْتَكْ المَجَّانِيَّة!",
}

MIN_FRAMES = {
    "s1_hook": 140,
    "s2_problem": 150,
    "s3_reveal": 180,
    "s4_core": 240,
    "s5_signature": 280,
    "s6_finance": 220,
    "s7_mobile": 190,
    "s8_scale": 170,
    "s9_cta": 175,
}


def get_audio_duration(path: str) -> float:
    res = subprocess.run([FFMPEG_EXE, "-i", path], capture_output=True, text=True).stderr
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", res)
    if not m:
        return 4.5
    return int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])


def find_local_source(key: str) -> str | None:
    for ext in (".wav", ".mp3", ".m4a", ".ogg", ".flac"):
        candidate = os.path.join(IN_DIR, f"{key}{ext}")
        if os.path.exists(candidate) and os.path.getsize(candidate) > 1000:
            return candidate
    return None


def synthesize_via_gemini_api(key: str, text: str, api_key: str, model: str, voice_name: str, out_wav: str):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": text,
                        "speech_metadata": {
                            "speaker": voice_name,
                            "style": STYLE_INSTRUCTIONS,
                        },
                    }
                ],
            }
        ],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": voice_name,
                    }
                }
            },
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "x-goog-api-key": api_key,
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    parts = data["candidates"][0]["content"]["parts"]
    pcm_bytes = None
    for part in parts:
        inline = part.get("inlineData") or part.get("inline_data")
        if inline and inline.get("data"):
            pcm_bytes = base64.b64decode(inline["data"])
            break
    if not pcm_bytes:
        raise RuntimeError(f"No audio payload returned by Gemini TTS for {key}")

    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(24000)
        wf.writeframes(pcm_bytes)


def detect_tail_burst_cut(audio_path: str) -> float | None:
    """Detect an isolated post-silence static burst at the end of a TTS clip and return a clean cut point (sec)."""
    res = subprocess.run(
        [FFMPEG_EXE, "-i", audio_path, "-ac", "1", "-ar", "48000", "-f", "s16le", "-"],
        capture_output=True,
    )
    if not res.stdout:
        return None
    samples = struct.unpack(f"<{len(res.stdout) // 2}h", res.stdout)
    win = 2400  # 50ms at 48kHz
    blocks = []
    for j in range(0, len(samples), win):
        chunk = samples[j : j + win]
        if len(chunk) < 800:
            continue
        rms = math.sqrt(sum(x * x for x in chunk) / len(chunk)) / 32768.0
        blocks.append(rms)
    if len(blocks) < 10:
        return None

    i = len(blocks) - 1
    while i >= 0 and blocks[i] <= 0.012:
        i -= 1
    burst_end = i
    while i >= 0 and blocks[i] > 0.015:
        i -= 1
    burst_start = i + 1
    burst_blocks = burst_end - burst_start + 1
    if burst_blocks <= 0 or burst_blocks > 8:
        return None

    k = burst_start - 1
    while k >= 0 and blocks[k] < 0.01:
        k -= 1
    speech_end_block = k + 1
    sil_blocks = burst_start - speech_end_block
    if sil_blocks < 2 or speech_end_block < 5:
        return None

    speech_end_sec = speech_end_block * 0.05
    sil_sec = sil_blocks * 0.05
    return round(speech_end_sec + min(0.07, sil_sec * 0.45), 3)


def clean_mp3_tail_burst(mp3_path: str) -> bool:
    """Trim any trailing post-silence burst from an MP3 with a smooth 35ms fade-out and 140ms digital silence."""
    cut_sec = detect_tail_burst_cut(mp3_path)
    if cut_sec is None:
        return False
    tmp_mp3 = f"{mp3_path}.clean.mp3"
    fade_start = max(0.0, cut_sec - 0.035)
    af = f"atrim=0:{cut_sec:.3f},afade=t=out:st={fade_start:.3f}:d=0.035,apad=pad_dur=0.14"
    try:
        subprocess.run(
            [FFMPEG_EXE, "-y", "-i", mp3_path, "-af", af, "-c:a", "libmp3lame", "-b:a", "192k", tmp_mp3],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        os.replace(tmp_mp3, mp3_path)
        return True
    finally:
        if os.path.exists(tmp_mp3):
            os.remove(tmp_mp3)


def process_audio_to_mp3(src_path: str, dst_mp3: str, speed: float):
    # Trim leading/trailing dead silence slightly, apply speed (1.05x), normalize to -14 LUFS, strip tail crackle
    filters = [
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04",
        "areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse",
        f"atempo={speed:.3f}",
        "loudnorm=I=-14:TP=-1.5:LRA=6",
        "apad=pad_dur=0.14",
    ]
    subprocess.run(
        [
            FFMPEG_EXE,
            "-y",
            "-i",
            src_path,
            "-af",
            ",".join(filters),
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            dst_mp3,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    clean_mp3_tail_burst(dst_mp3)


def main():
    parser = argparse.ArgumentParser(description="Integrate Google AI Studio audio into Rafiq 72s Promo")
    parser.add_argument("--speed", type=float, default=1.05, help="Audio speed multiplier (default: 1.05)")
    parser.add_argument("--voice", default="Mako", help="Gemini TTS prebuilt voice (default: Mako)")
    parser.add_argument("--model", default="gemini-3.8-flash-tts", help="Gemini TTS model ID")
    parser.add_argument("--clean-tails", action="store_true", help="Clean trailing tail bursts in existing vo_promo MP3s")
    parser.add_argument("--render", action="store_true", help="Re-render Remotion rafiq-promo-72s after updating audio")
    args = parser.parse_args()

    if args.clean_tails:
        manifest = {}
        cleaned = 0
        for key in SMART_PROMO_SEGMENTS:
            out_mp3 = os.path.join(OUT_DIR, f"{key}.mp3")
            if not os.path.exists(out_mp3):
                continue
            did = clean_mp3_tail_burst(out_mp3)
            if did:
                cleaned += 1
            dur = get_audio_duration(out_mp3)
            frames = max(MIN_FRAMES[key], math.ceil(dur * 30) + 24)
            manifest[key] = {"durationSec": round(dur, 2), "frames": frames, "file": f"vo_promo/{key}.mp3"}
            print(f"  {key}.mp3 -> {'Cleaned burst' if did else 'Clean'} ({dur:.2f}s -> {frames}f)")
        with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
            json.dump(manifest, f, ensure_ascii=False, indent=2)
        print(f"Cleaned {cleaned} clip(s) and updated {MANIFEST_PATH}")
        return

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    manifest = {}
    if os.path.exists(MANIFEST_PATH):
        with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
            manifest = json.load(f)

    updated = 0
    for key, text in SMART_PROMO_SEGMENTS.items():
        local_src = find_local_source(key)
        temp_wav = os.path.join(IN_DIR, f"_api_{key}.wav")
        out_mp3 = os.path.join(OUT_DIR, f"{key}.mp3")

        if local_src:
            print(f"🎧 Processing AI Studio file: {os.path.basename(local_src)} @ {args.speed}x...", flush=True)
            process_audio_to_mp3(local_src, out_mp3, args.speed)
            updated += 1
        elif api_key:
            print(f"🎙️ Generating via Gemini TTS ({args.model} / {args.voice}): {key}...", flush=True)
            try:
                synthesize_via_gemini_api(key, text, api_key, args.model, args.voice, temp_wav)
                process_audio_to_mp3(temp_wav, out_mp3, args.speed)
                updated += 1
            finally:
                if os.path.exists(temp_wav):
                    os.remove(temp_wav)
        else:
            if os.path.exists(out_mp3):
                dur = get_audio_duration(out_mp3)
                frames = max(MIN_FRAMES[key], math.ceil(dur * 30) + 24)
                manifest[key] = {"durationSec": round(dur, 2), "frames": frames, "file": f"vo_promo/{key}.mp3"}
                print(f"  ⏭️ Keeping existing track for {key} (no file in vo_aistudio/ and no GEMINI_API_KEY)")
            continue

        dur = get_audio_duration(out_mp3)
        frames = max(MIN_FRAMES[key], math.ceil(dur * 30) + 24)
        manifest[key] = {"durationSec": round(dur, 2), "frames": frames, "file": f"vo_promo/{key}.mp3"}
        print(f"  ✅ Updated {key}.mp3 ({dur:.2f}s -> {frames}f)", flush=True)

    if updated == 0:
        print(
            "\nℹ️ No files found in video_generator/remotion/public/vo_aistudio/ and GEMINI_API_KEY is not set.\n"
            "Save your exported AI Studio clips (s1_hook.wav .. s9_cta.wav) there, or set $env:GEMINI_API_KEY,\n"
            "then re-run this script!"
        )
        return

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"\n✨ Updated {MANIFEST_PATH} ({updated} tracks @ {args.speed}x)", flush=True)

    if args.render:
        print("\n🎬 Triggering Remotion render: rafiq-promo-72s...", flush=True)
        subprocess.run("npm run render:promo", cwd=REMOTION_DIR, shell=True, check=True)


if __name__ == "__main__":
    main()
