#!/usr/bin/env python3
"""
RAFIQ POS — Pro Non-Robotic Arabic Voiceover Helper
Supports ElevenLabs (eleven_multilingual_v2) via API key or custom studio/Lahajati audio drop-in.
Saves normalized tracks into video_generator/remotion/public/vo_pro/<campaign-id>.mp3
so Remotion automatically mixes and ducks background music cleanly.
"""
import os
import sys
import json
import urllib.request
import urllib.error

OUT_DIR = os.path.join(os.path.dirname(__file__), "remotion", "public", "vo_pro")
os.makedirs(OUT_DIR, exist_ok=True)

# Crisp Egyptian commercial voice scripts (~13-15 seconds each at natural ad pace)
AD_SCRIPTS = {
    "sm-barcode-speed": (
        "في ساعة الذروة، الزبون ما بيستناش! "
        "مع رفيق POS، امسح الباركود على طول من غير ما تقلب لغة الكيبورد، "
        "واحسب الجبن واللحوم بالميزان بالجرام، وطلع الباقي والإيصال في ثانية واحدة!"
    ),
    "sm-hold-offline": (
        "زبون نسي حاجة وراك طابور؟ علق فاتورته بضغطة F6، واخدم اللي بعده فوراً، "
        "وارجع لها في ثانية! وكله شغال أوفلاين مية في المية ومؤمن ضد قطع الكهرباء."
    ),
    "rs-floor-tables": (
        "طاولات الكافيه والمطعم بتتوه في الزحمة؟ "
        "مع خريطة الصالة التفاعلية في رفيق، بتشوف كل ترابيزة والويتر والحساب لحظة بلحظة، "
        "وتستدعي الطلب أو تنقله بلمسة واحدة."
    ),
    "rs-modifiers-delivery": (
        "أوردر المطبخ وصل غلط تاني؟ في رفيق بتختار الإضافات زي الجبنة الزيادة وبدون بصل، "
        "فتنزل على بون المطبخ واضحة فوراً، وتتابع الدليفري وعهدة الطيارين بالمليم!"
    ),
    "ph-alternatives": (
        "الصنف ناقص والعميل هيمشي؟ بضغطة F8 محرك البدائل في رفيق بيطلعلك كل المثائل المتوفرة "
        "بنفس المادة الفعالة، تقارن السعر والرصيد وتستبدل في السلة في ثانية!"
    ),
    "ph-interactions": (
        "أمان المريض أهم من أي بيعة! أول ما يتسجل دوايين بيتعارضوا في روشتة واحدة، "
        "رفيق بيوقف الصرف فورا بتحذير سريري واضح، ويشرح السبب ويقترح البديل الآمن."
    ),
    "ph-expiry-batches": (
        "الأدوية اللي قربت تنتهي ما بقتش خسارة! رفيق بينبهك بالألوان قبل الصلاحية بشهور، "
        "ويصرف التشغيلة الأقرب تلقائيا علشان توصل لصفر رواكد وصفر غرامات."
    ),
    "cl-size-matrix": (
        "لسه بتسجل كل مقاس ولون في صنف لوحده؟ في رفيق بتكتب اسم الموديل والسعر مرة واحدة، "
        "ومصفوفة المقاسات والألوان بتولدلك كل التركيبات والباركود بضغطة زر!"
    ),
    "cl-barcode-labels": (
        "تيكت باركود شيك باسم محلك والسعر والمقاس جاهز للطباعة في ثواني! "
        "مع جرد فوري بالاسكانر يكشفلك أي عجز في المخزن من غير ما تقفل المحل."
    ),
    "mg-zreport-closing": (
        "عاوز تقفل يومك وإنت مطمن؟ تقرير إقفال الوردية Z-Report في رفيق بيطابق الكاش "
        "والفيزا وإنستاباي والمحافظ بالمليم، والدرج يطلع مظبوط كل ليلة."
    ),
}


def generate_with_elevenlabs(campaign_id: str, text: str, api_key: str, voice_id: str):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    payload = {
        "text": text,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {
            "stability": 0.45,
            "similarity_boost": 0.78,
            "style": 0.45,
            "use_speaker_boost": True,
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    out_path = os.path.join(OUT_DIR, f"{campaign_id}.mp3")
    with urllib.request.urlopen(req, timeout=60) as resp:
        with open(out_path, "wb") as f:
            f.write(resp.read())
    print(f"✅ Saved ElevenLabs track: {out_path}")


def main():
    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    # Default public multilingual voice (user can pass any cloned/Egyptian ElevenLabs voice ID)
    voice_id = os.environ.get("ELEVENLABS_VOICE_ID", "pNInz6obpgDQGcFmaJgB").strip()

    if not api_key:
        print(
            "ℹ️ ELEVENLABS_API_KEY is not set.\n"
            "To keep ads 100% free of robotic AI voices, robotic edge-tts fallback is DISABLED.\n\n"
            "Options for natural studio-quality Arabic/Egyptian voiceovers:\n"
            "  1) Lahajati (https://lahajati.ai) — Best native Egyptian Cairene ad voice (Free 10,000 pts/mo):\n"
            "     Copy scripts from video_generator/EGYPTIAN_ADS_VOICE_SCRIPTS.md,\n"
            "     download MP3s as video_generator/remotion/public/vo_pro/<campaign-id>.mp3.\n"
            "  2) ElevenLabs (eleven_multilingual_v2):\n"
            "     Set $env:ELEVENLABS_API_KEY and optional $env:ELEVENLABS_VOICE_ID, then re-run this script.\n"
        )
        return

    only = sys.argv[1:] if len(sys.argv) > 1 else list(AD_SCRIPTS.keys())
    for cid in only:
        if cid not in AD_SCRIPTS:
            print(f"⚠️ Unknown campaign ID: {cid}")
            continue
        try:
            generate_with_elevenlabs(cid, AD_SCRIPTS[cid], api_key, voice_id)
        except urllib.error.HTTPError as e:
            print(f"❌ ElevenLabs API error for {cid}: {e.code} {e.read().decode('utf-8', 'ignore')}")


if __name__ == "__main__":
    main()
