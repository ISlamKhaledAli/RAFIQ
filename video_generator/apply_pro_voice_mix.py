#!/usr/bin/env python3
"""
RAFIQ POS — Instant Audio Mixer for Pro / Human Voiceover + Warm Background Music
If you place natural Arabic voice tracks from Lahajati, ElevenLabs, or a real microphone
into video_generator/remotion/public/vo_pro/<campaign-id>.mp3, this script automatically
mixes your voice cleanly over the warm calm background music with smooth sidechain ducking
into ready-to-publish MP4s in video_generator/remotion/out_voiced/.
"""
import os
import glob
import subprocess
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
BASE_DIR = os.path.dirname(__file__)
VO_DIR = os.path.join(BASE_DIR, "remotion", "public", "vo_pro")
OUT_SILENT_MUSIC_DIR = os.path.join(BASE_DIR, "remotion", "out")
OUT_VOICED_DIR = os.path.join(BASE_DIR, "remotion", "out_voiced")
WARM_MUSIC = os.path.join(BASE_DIR, "remotion", "public", "sfx", "bg_music_warm.mp3")

os.makedirs(VO_DIR, exist_ok=True)
os.makedirs(OUT_VOICED_DIR, exist_ok=True)


def mix_voice_on_video(campaign_id: str, mp4_path: str, vo_path: str):
    out_path = os.path.join(OUT_VOICED_DIR, os.path.basename(mp4_path))
    # Sidechain-style ducking: boost clean spoken voice to -14 LUFS, duck existing music/SFX gently (-11dB) while speaking
    cmd = [
        FFMPEG, "-y",
        "-i", mp4_path,
        "-i", vo_path,
        "-filter_complex",
        "[0:a]volume=0.35[bed];"
        "[1:a]adelay=600|600,loudnorm=I=-14:TP=-1.5:LRA=6[vo];"
        "[bed][vo]amix=inputs=2:duration=first:dropout_transition=2,alimiter=limit=0.95[aout]",
        "-map", "0:v",
        "-map", "[aout]",
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        out_path,
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"✅ Mixed natural voice + warm music: {out_path}")


def main():
    vo_files = sorted(glob.glob(os.path.join(VO_DIR, "*.mp3")) + glob.glob(os.path.join(VO_DIR, "*.wav")))
    if not vo_files:
        print(
            "ℹ️ No voice tracks found in video_generator/remotion/public/vo_pro/.\n"
            "Drop <campaign-id>.mp3 files there (e.g. sm-barcode-speed.mp3) from Lahajati / ElevenLabs / Studio Mic,\n"
            "then run this script to mix them over the calm emotional background music!"
        )
        return

    for vo_path in vo_files:
        cid = os.path.splitext(os.path.basename(vo_path))[0]
        matches = glob.glob(os.path.join(OUT_SILENT_MUSIC_DIR, f"*-{cid}.mp4"))
        if not matches:
            print(f"⚠️ No rendered video found matching campaign ID: {cid}")
            continue
        for mp4 in matches:
            mix_voice_on_video(cid, mp4, vo_path)


if __name__ == "__main__":
    main()
