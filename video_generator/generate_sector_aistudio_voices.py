#!/usr/bin/env python3
"""
RAFIQ POS — Google AI Studio (Gemini 3.8 Flash TTS - Mako) Voice Generator for All 10 Sector Videos
Generates all 35 Egyptian Arabic commercial segments (10 hooks + 20 feature scenes + 5 sector outros)
using:
  - Model: gemini-3.8-flash-tts
  - Voice: Mako (via prebuiltVoiceConfig + speech_metadata)
  - Style Instructions: Energetic Cairo Egyptian tech YouTuber, fast-paced, crisp pauses
  - Smart Arabic diacritization + Arabized English terms
  - ffmpeg post-processing: 1.05x speed (atempo=1.05) + -14 LUFS loudness normalization

Outputs MP3 tracks into video_generator/remotion/public/vo_mako/
and updates video_generator/remotion/src/data/audioManifestEgy.json.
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
import time
import urllib.error
import urllib.request
import wave
import imageio_ffmpeg

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE_DIR, "remotion", "public", "vo_mako")
MANIFEST_PATH = os.path.join(BASE_DIR, "remotion", "src", "data", "audioManifestEgy.json")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(MANIFEST_PATH), exist_ok=True)

STYLE_INSTRUCTIONS = (
    "Perform as an energetic, sharp Egyptian tech YouTuber speaking authentic Cairo Egyptian Arabic. "
    "Fast-paced, confident, crisp pauses at commas and ellipses."
)

# 35 Smart-Diacritized Cairo Egyptian Segments matching the 10 full-workflow captures
SECTOR_SEGMENTS = {
    # 1. Supermarket 1 — Barcode Speed & Weight Scale
    "sm1_hook": (
        "الزَّحْمَة وَاقْفَة عَلى الكَاشِيرْ فِي سَاعِةِ الذَّرْوَة؟... "
        "دِلْوَقْتِي تِقْدَرْ تِنْهِي طَابُورْ السُّوبَرْمَارْكِتْ مَعَ نِظَامْ رَفِيقْ!"
    ),
    "sm1_s1": (
        "اِضْرَبْ البَارْكُودْ عَلى طُولْ مِنْ غِيرْ مَا تِقْلِبْ لُغِةِ الكِيبُورْدْ... "
        "المُنْتَجْ بِيِنْزِلْ فِي الفَاتُورَة بِسِعْرُه وِخَصْمُه فِي نَفْسِ الثَّانْيَة."
    ),
    "sm1_s2": (
        "وِكَمَانْ حِسَابْ المِيزَانْ بِالجْرَامْ لِلْجِبْنَة وَاللُّحُومْ... "
        "اِخْتَارْ الوَزْنْ، وِرَفِيقْ يِحْسِبْ البَاقِي وَيِحْفَظْ الفَاتُورَة فَوْراً."
    ),

    # 2. Supermarket 2 — Hold Bill F6 & Offline Safety
    "sm2_hook": (
        "زِبُونْ نِسِي حَاجَة وَالطَّابُورْ وَاقِفْ وَرَاهْ؟... "
        "مَاتِمَسَّحْشِ الفَاتُورَة وَلَا تْعَطَّلْ حَرَكِةِ المَحَلّ!"
    ),
    "sm2_s1": (
        "بِضَغْطِة إِفْ سِتَّة، بِتْعَلَّقْ الفَاتُورَة بِكُلِّ أَصْنَافْهَا... "
        "وِتِفْتَحْ فَاتُورَة جِدِيدَة لِلزِّبُونْ اللِّي بَعْدُه فِي ثَانْيَة وَحْدَة."
    ),
    "sm2_s2": (
        "وِبْكِلِكْ وَاحِدْ تِرْجَعْ لِلْفَاتُورَة المَعَلَّقَة كَامْلَة وِتْكَمِّلْ حِسَابْهَا... "
        "وِالنِّظَامْ كُلُّه شَغَّالْ بِدُونْ نِتّ مِيَّة فِي المِيَّة وِآَمِنْ لَوْ الكَهْرَبَا قَطَعَتْ."
    ),

    # 3. Restaurant 1 — Interactive Floor Plan & Tables
    "rs1_hook": (
        "حِسَابَاتْ التَّرَابِيزَاتْ بِتُّوهْ مِنَّكْ فِي الزَّحْمَة؟... "
        "مَعَ رَفِيقْ، خَرِيطِةِ الصَّالَة كُلَّهَا قُدَّامْ عِينَكْ!"
    ),
    "rs1_s1": (
        "بِتْشُوفْ كُلِّ تَرَابِيزَة حَالِتْهَا إِيه بِالأَلْوَانْ... "
        "الفَاضْيَة، وَالمَشْغُولَة، وَاللِّي طَبَعَتْ الشِّيكْ، مَعَ اِسْمِ الوِيتَرْ وِعَدَدِ الضُّيُوفْ."
    ),
    "rs1_s2": (
        "وِبْلَمْسَة وَحْدَة تِسْتَدْعِي حِسَابْ أَيِّ تَرَابِيزَة أَوْ تْزَوِّدْ أُورْدَرْهَا... "
        "وِتِطْبَعْ لِلْمَطْبَخْ وَالبَارْ وِتْقَفِّلْ الشِّيكْ مِنْ غِيرْ أَيِّ لَخْبَطَة."
    ),

    # 4. Restaurant 2 — Modifiers & Delivery Command
    "rs2_hook": (
        "أُورْدَرْ المَطْبَخْ نِزِلْ غَلَطْ أَوْ حِسَابْ الطَّيَّارِينْ بِيِتْلَخْبَطْ؟... "
        "رَفِيقْ بِيِظْبُطْلَكْ الصَّالَة وَالدِّلِيفَرِي بِالمِلِّيمْ!"
    ),
    "rs2_s1": (
        "العَمِيلْ طَلَبْ جِبْنَة زِيَادَة أَوْ بِدُونْ بَصَلْ؟... "
        "اِخْتَارْ الإِضَافَاتْ وِمُلَاحَظَاتِ الشِّيفْ، وِبْتِطَّبَعْ وَاضْحَة فِي المَطْبَخْ فَوْراً."
    ),
    "rs2_s2": (
        "وِفِي مَرْكَزْ الدِّلِيفَرِي، بِتْسَجِّلْ العِنْوَانْ بِرَقَمِ التِّلِيفُونْ، "
        "وِرُسُومْ المَنْطِقَة بِتِنْزِلْ أُوتُومَاتِيكْ... مَعَ إِسْنَادِ الطَّيَّارْ وِتَصْفِيِةِ عُهْدِتُه."
    ),

    # 5. Pharmacy 1 — F8 Alternatives Engine
    "ph1_hook": (
        "الدَّوَا نَاقِصْ وَالعَمِيلْ هَيِمْشِي لِصَيْدَلِيَّة تَانْيَة؟... "
        "مَعَ رَفِيقْ، عُمْرَكْ مَا هَتْمَشِّي زِبُونْ!"
    ),
    "ph1_s1": (
        "بِضَغْطِة إِفْ تَمَانْيَة، مُحَرِّكْ البَدَايِلْ بِيْطَلَّعْلَكْ كُلِّ المَثَايِلْ المَوْجُودَة عَلى الرَّفّ... "
        "بِنَفْسِ المَادَّةِ الفَعَّالَة، وِمْرَتَّبِينْ بِفَرْقِ السِّعْرْ."
    ),
    "ph1_s2": (
        "اِخْتَارْ المَثِيلْ الأَنْسَبْ وِبَدِّلُه فِي السَّلَّة بِنَقْرَة وَحْدَة... "
        "الفَاتُورَة بِتِتْحَدَّثْ بِالسِّعْرْ الأَوْفَرْ، وِالعَمِيلْ يِمْشِي مَبْسُوطْ."
    ),

    # 6. Pharmacy 2 — Clinical Drug-Drug Interactions
    "ph2_hook": (
        "رُوشِتَّة فِيهَا دَوَايِينْ بِيِتْعَارْضُوا وِمُمْكِنْ يِضُرُّوا المَرِيضْ؟... "
        "رَفِيقْ بِيِحْمِيكْ قَبْلِ إِتْمَامِ البَيْعْ!"
    ),
    "ph2_s1": (
        "أَوَّلْ مَا يِتْسَجِّلْ دَوَايِينْ بِيْنْهُمْ تَعَارُضْ خَطِيرْ، "
        "النِّظَامْ بِيْوَقَّفْ الصَّرْفْ فَوْراً بِتَحْذِيرْ أَحْمَرْ وَاضِحْ... وِيِشْرَحْلَكْ السَّبَبْ بِالعَرَبِي."
    ),
    "ph2_s2": (
        "وِكَمَانْ بِيِقْتَرِحْلَكْ البَدِيلْ الآَمِنْ بِضَغْطَة، "
        "أَوْ يُوَثَّقْ مُوَافَقِةِ الصَّيْدَلِي المُشْرِفْ بِرَقَمْ سِرِّي فِي سِجِلِّ التَّدْقِيقْ."
    ),

    # 7. Pharmacy 3 — Batches & Expiry Tracking
    "ph3_hook": (
        "أَدْوِيَة بِتِنْتِهِي فِي الرَّفّ وِبْتِتْحِسِبْ عَلِيكْ خَسَارَة كُلِّ شَهْرْ؟... "
        "رَفِيقْ بِيْرَاقِبْ الصَّلَاحِيَّة بَدَالَكْ!"
    ),
    "ph3_s1": (
        "مِنْ شَاشِةِ التَّشْغِيلَاتْ، بِتْشُوفْ بِأَلْوَانْ وَاضْحَة الدُّفْعَاتْ المُنْتَهِيَة وَاللِّي قَرَّبَتْ تِنْتِهِي... "
        "قَبْلِ مِيعَادْهَا بِشُهُورْ عَلَشَانْ تِلْحَقْ تْرَجَّعْهَا."
    ),
    "ph3_s2": (
        "وِالنِّظَامْ بِيِصْرِفْ التَّشْغِيلَة الأَقْرَبْ فِي الإِنْتِهَاء أُوتُومَاتِيكْ... "
        "وِمُسْتَحِيلْ يِسْمَحْ بِبَيْعْ أَيِّ عِلْبَة مُنْتَهِيَة عَلى الكَاشِيرْ."
    ),

    # 8. Clothing 1 — Size & Color Matrix
    "cl1_hook": (
        "بِتْضَيَّعْ سَاعَاتْ تْسَجِّلْ كُلِّ مَقَاسْ وِلُونْ لِوَحْدُه؟... "
        "مَعَ رَفِيقْ، المَوْدِيلْ كُلُّه فِي شَاشَة وَحْدَة!"
    ),
    "cl1_s1": (
        "بِتِكْتِبْ اِسْمِ القَمِيصْ أَوْ الحِذَاء وِالسِّعْرْ مَرَّة وَحْدَة... "
        "وِتِخْتَارْ المَقَاسَاتْ وَالأَلْوَانْ، وِالمَصْفُوفَة بِتِتْبِنِي لِوَحْدَهَا."
    ),
    "cl1_s2": (
        "وِبْضَغْطَة زُرَارْ، النِّظَامْ بِيْوَلِّدْ بَارْكُودْ فَرِيدْ لِكُلِّ تَرْكِيبَة "
        "وِيِحْفَظْ أَرْصِدِةِ المَحَلّ كُلَّهَا فِي المَخْزَنْ فِي ثَوَانِي."
    ),

    # 9. Clothing 2 — Barcode Ticket Labels & Stock Audit
    "cl2_hook": (
        "عَاوِزْ تِطْبَعْ تِيكِتْ بَارْكُودْ شِيكْ عَلى الهِدُومْ وِتِجْرِدْ المَحَلّ بِسُرْعَة؟... "
        "رَفِيقْ جَاهِزْ بِكُلِّ دَه!"
    ),
    "cl2_s1": (
        "بِتِخْتَارْ الأَصْنَافْ وِتْحَدِّدْ عَدَدِ النُّسَخْ عَلى قَدِّ رَصِيدِ المَخْزَنْ... "
        "وِبِيِشْتَغَلْ عَلى طَابِعَاتِ البَارْكُودْ الحَرَارِيَّة أَوْ وَرَقْ إِيه فُورْ."
    ),
    "cl2_s2": (
        "وِبِتْشُوفْ مُعَايَنَة حَيَّة لِلتِّيكِتْ بِاسْمِ مَحَلَّكْ وِالسِّعْرْ وَالمَقَاسْ قَبْلِ الطِّبَاعَة... "
        "وِتِجْرِدْ المَخْزَنْ بِالإِسْكَانَرْ فِي دَقَايِقْ."
    ),

    # 10. Management — Today Dashboard & Z-Report Security
    "mg1_hook": (
        "الدُّرْجْ فِيه عَجْزْ وِمِشْ عَارِفْ الفَرْقْ جَايْ مْنِينْ؟... "
        "مَعَ رَفِيقْ بِتِقْفِلْ يُومَكْ وِإِنْتَ مِطَّمِّنْ!"
    ),
    "mg1_s1": (
        "طُولْ اليُومْ بِتْتَابِعْ المَبِيعَاتْ وِصَافِي الأَرْبَاحْ مِنْ لَوْحِةِ اليُومْ... "
        "مَعَ فَصْلْ كَامِلْ بَيْنْ كَاشِ الدُّرْجْ وَالمَحَافِظْ وَالفِيزَا وِإِنِسْتَابَايْ."
    ),
    "mg1_s2": (
        "وِآخِرِ اليُومْ بِتْعِدِّ فِلُوسِ الدُّرْجْ وِتْقَفِّلْ بِتَقْرِيرْ زِدْ رِيبُورْتْ... "
        "يِطَابِقْ بِالمِلِّيمْ، وِمَحَدِّشْ يِقْدَرْ يِعَدِّلْ أَيِّ قِيدْ."
    ),

    # Shared Crisp Sector Outros
    "outro_sm": "نِظَامْ رَفِيقْ، أَسْرَعْ كَاشِيرْ لِلسُّوبَرْمَارْكِتْ وِشَغَّالْ بِدُونْ نِتّ. كَلِّمْنَا دِلْوَقْتِي، وِاطْلُبْ تَجْرِبْتَكْ المَجَّانِيَّة!",
    "outro_rs": "نِظَامْ رَفِيقْ لِإِدَارِةِ المَطَاعِمْ وَالكَافِيهَاتْ بِاحْتِرَافِيَّة. كَلِّمْنَا دِلْوَقْتِي، وِجَرَّبُه مَجَّاناً فِي مَكَانَكْ!",
    "outro_ph": "نِظَامْ رَفِيقْ، أَمَانْ لِلْمَرِيضْ وِحِفْظْ لِمَبِيعَاتِ صَيْدَلِيِّتَكْ. كَلِّمْنَا دِلْوَقْتِي، وِاطْلُبْ تَجْرِبْتَكْ المَجَّانِيَّة!",
    "outro_cl": "نِظَامْ رَفِيقْ، أَشْيَكْ وِأَسْهَلْ سِيسْتِمْ لِمَحَلَّاتِ المَلَابِسْ وَالأَحْذِيَة. كَلِّمْنَا دِلْوَقْتِي، وِاطْلُبْ نُسْخِتَكْ المَجَّانِيَّة!",
    "outro_mg": "اِطَّمِّنْ عَلى شُغْلَكْ وِفِلُوسَكْ كُلِّ لِيلَة مَعَ رَفِيقْ، مِنْ وِينْدُوزْ سَبْعَة لِإِحْدَى عَشَرْ. كَلِّمْنَا دِلْوَقْتِي!",
}


def get_audio_duration(path: str) -> float:
    res = subprocess.run([FFMPEG_EXE, "-i", path], capture_output=True, text=True).stderr
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", res)
    if not m:
        return 4.5
    return int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])


def synthesize_via_gemini(text: str, api_key: str, model: str, voice_name: str, out_wav: str):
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

    for attempt in range(8):
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "x-goog-api-key": api_key,
                "Content-Type": "application/json",
            },
            method="POST",
        )
        try:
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
                raise RuntimeError("Empty audio data returned from Gemini TTS")
            with wave.open(out_wav, "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(24000)
                wf.writeframes(pcm_bytes)
            return
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", "ignore")
            is_daily_exhausted = "PerDay" in body or "per day" in body.lower()
            m_delay = re.search(r'"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"', body)
            parsed_delay = math.ceil(float(m_delay.group(1))) if m_delay else 0
            if e.code in (429, 500, 503) and attempt < 5 and not is_daily_exhausted and parsed_delay <= 120:
                wait_s = parsed_delay + 2 if parsed_delay > 0 else 15 * (attempt + 1)
                wait_s = min(65, max(8, wait_s))
                print(f"     ⏳ Rate/Server {e.code}, retrying in {wait_s}s...", flush=True)
                time.sleep(wait_s)
                continue
            raise RuntimeError(f"HTTP {e.code}: {body[:350]}")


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

    # Walk backwards past trailing digital silence, then past the non-speech tail burst (<= 400ms)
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


def process_audio_to_mp3(src_wav: str, dst_mp3: str, speed: float):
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
            src_wav,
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
    parser = argparse.ArgumentParser(description="Generate 35 Mako voices for Rafiq 10 sector ads")
    parser.add_argument("--speed", type=float, default=1.05, help="Audio speed multiplier (default: 1.05)")
    parser.add_argument("--voice", default="Mako", help="Gemini TTS prebuilt voice (default: Mako)")
    parser.add_argument(
        "--model",
        default="auto",
        help="Gemini TTS model ID or 'auto' (tries gemini-3.8-flash-tts then gemini-3.8-flash-lite-tts)",
    )
    parser.add_argument("--force", action="store_true", help="Regenerate even if MP3 already exists")
    parser.add_argument("--clean-tails", action="store_true", help="Strip trailing static bursts from cached vo_mako MP3s without API calls")
    parser.add_argument("--render", action="store_true", help="Re-render all 10 vertical ads after generation")
    args = parser.parse_args()

    if args.clean_tails:
        manifest = {}
        cleaned = 0
        for idx, key in enumerate(SECTOR_SEGMENTS.keys(), 1):
            out_mp3 = os.path.join(OUT_DIR, f"{key}.mp3")
            if not os.path.exists(out_mp3):
                raise FileNotFoundError(f"Missing cached MP3: {out_mp3}")
            did_clean = clean_mp3_tail_burst(out_mp3)
            if did_clean:
                cleaned += 1
            dur = get_audio_duration(out_mp3)
            frames = math.ceil(dur * 30) + 22
            manifest[key] = {"durationSec": round(dur, 2), "frames": frames, "file": f"vo_mako/{key}.mp3"}
            status = "Cleaned tail burst" if did_clean else "Already clean"
            print(f"[{idx}/{len(SECTOR_SEGMENTS)}] {key}.mp3 -> {status} ({dur:.2f}s -> {frames}f)", flush=True)
        with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
            json.dump(manifest, f, ensure_ascii=False, indent=2)
        print(f"\n✨ Saved {MANIFEST_PATH} (35 Mako tracks; cleaned: {cleaned})", flush=True)
        if args.render:
            remotion_dir = os.path.join(BASE_DIR, "remotion")
            subprocess.run("node render_all.mjs vertical", cwd=remotion_dir, shell=True, check=True)
        return

    keys_raw = os.environ.get("GEMINI_API_KEYS", "").strip() or os.environ.get("GEMINI_API_KEY", "").strip()
    api_keys = [k.strip() for k in keys_raw.split(",") if k.strip()]
    if not api_keys:
        raise RuntimeError("GEMINI_API_KEYS or GEMINI_API_KEY environment variable is required")

    model_pool = (
        ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"]
        if args.model == "auto"
        else [args.model]
    )
    # Build (api_key, model) rotation pairs so multiple keys & models exhaust cleanly
    combos = [(k, m) for k in api_keys for m in model_pool]
    combo_idx = 0

    manifest = {}
    if os.path.exists(MANIFEST_PATH):
        try:
            with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
                manifest = json.load(f)
        except Exception:
            manifest = {}

    total = len(SECTOR_SEGMENTS)
    generated_now = 0
    for idx, (key, text) in enumerate(SECTOR_SEGMENTS.items(), 1):
        out_mp3 = os.path.join(OUT_DIR, f"{key}.mp3")
        raw_wav = os.path.join(OUT_DIR, f"_raw_{key}.wav")

        if not args.force and os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 5000:
            dur = get_audio_duration(out_mp3)
            frames = math.ceil(dur * 30) + 22
            manifest[key] = {"durationSec": round(dur, 2), "frames": frames, "file": f"vo_mako/{key}.mp3"}
            print(f"[{idx}/{total}] ⏭️ Cached: {key}.mp3 ({dur:.2f}s -> {frames}f)", flush=True)
            continue

        while combo_idx < len(combos):
            active_key, active_model = combos[combo_idx]
            print(
                f"[{idx}/{total}] 🎙️ Generating {key} (Key#{combo_idx // len(model_pool) + 1} / {active_model} / {args.voice} @ {args.speed}x)...",
                flush=True,
            )
            try:
                synthesize_via_gemini(text, active_key, active_model, args.voice, raw_wav)
                process_audio_to_mp3(raw_wav, out_mp3, args.speed)
                generated_now += 1
                break
            except RuntimeError as err:
                if "HTTP 429" in str(err) and combo_idx + 1 < len(combos):
                    print(f"     ⚠️ Quota reached on combo #{combo_idx + 1} ({active_model}), rotating...", flush=True)
                    combo_idx += 1
                    continue
                raise
            finally:
                if os.path.exists(raw_wav):
                    os.remove(raw_wav)

        dur = get_audio_duration(out_mp3)
        frames = math.ceil(dur * 30) + 22
        manifest[key] = {"durationSec": round(dur, 2), "frames": frames, "file": f"vo_mako/{key}.mp3"}
        print(f"     ✅ Ready: {key}.mp3 ({dur:.2f}s -> {frames}f)", flush=True)
        time.sleep(4.0)

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"\n✨ Saved {MANIFEST_PATH} ({len(SECTOR_SEGMENTS)} Mako @ {args.speed}x tracks; newly generated: {generated_now})", flush=True)

    if args.render:
        remotion_dir = os.path.join(BASE_DIR, "remotion")
        print("\n🎬 Rendering all 10 vertical ads...", flush=True)
        subprocess.run("node render_all.mjs vertical", cwd=remotion_dir, shell=True, check=True)


if __name__ == "__main__":
    main()
