# الدليل الهندسي والعملي لإنتاج الفيديوهات (`video_generator/AGENTS.md`)

> هذا الملف يوثق البنية الفعلية لمشروع الفيديوهات والسكربتات والأصول في `c:\Users\khale\OneDrive\Desktop\RAFIQ\video_generator` لضمان العمل بدون أخطاء أو تخمين مسارات. يُقرأ دائماً بالتوازي مع [قواعد إنتاج الفيديو العالمية](../.agents/rules/video-production.md).

---

## 1. هيكل المجلد الفعلي (Verified Workspace Structure)

```text
video_generator/
├── AI_STUDIO_PROMO_SCRIPT.md               # سكربت البرومو الرئيسي بالتشكيل الذكي وإعدادات AI Studio
├── EGYPTIAN_ADS_VOICE_SCRIPTS.md           # سكربتات الإعلانات القطاعية
├── apply_aistudio_promo_voice.py           # معالجة ودمج صوت البرومو الرئيسي -> public/vo_promo/ + promoAudioManifest.json
├── generate_sector_aistudio_voices.py      # توليد ومعالجة صوت 35 مقطعاً للقطاعات + إزالة الخشولة (vo_mako/ + audioManifestEgy.json)
├── capture_sector_walkthroughs.py         # تسجيل شاشات البرنامج الحية بـ Playwright -> remotion/public/captures/*.mp4
└── remotion/
    ├── package.json                        # Remotion 4.0.547 + @remotion/lottie + @remotion/rive + @remotion/transitions + @remotion/sfx
    ├── tsconfig.json
    ├── remotion.config.ts                  # format: jpeg, overwriteOutput: true, gl: angle
    ├── render_all.mjs                      # رندر كل الحملات القطاعية العشر (vertical | horizontal | both)
    ├── out/                                # مخرجات الـ MP4 النهائية
    ├── public/
    │   ├── brand/                          # rafiq-logo-full.png, rafiq-logo-full-white.png, rafiq-logo-darkbg.png, rafiq-logo-lightbg.png, rafiq-logo-full-lightbg.png
    │   ├── captures/                       # تسجيلات التطبيق الحقيقية (sm_*, rs_*, ph_*, cl_*, mg_*)
    │   ├── fonts/                          # cairo-arabic-[200..900]-normal.woff2, cairo-latin-*
    │   ├── promo_art/                      # رسومات الاستوديو المولدة (مثل scene1a_store_interior.jpg)
    │   ├── sfx/                            # bg_music_warm.mp3, beep.wav, kaching.wav, printer.wav, click.wav, chime.wav, ding.wav, switch.wav, whip.wav, whoosh.wav
    │   ├── vo_aistudio/                    # ملفات AI Studio الخام الصادرة يدوياً للبرومو (s1_hook.wav .. s9_cta.wav)
    │   ├── vo_promo/                       # مقاطع البرومو المعالجة (-14 LUFS, 1.05x)
    │   └── vo_mako/                        # مقاطع الإعلانات القطاعية المعالجة (صوت Mako @ 1.05x + تنظيف الخشولة)
    └── src/
        ├── Root.tsx                        # تسجيل rafiq-promo-72s + 10 Vertical + 10 Horizontal
        ├── types.ts                        # AdSector, AdScene, ShortAdProps
        ├── components/
        │   ├── FontLoader.tsx              # يحمّل Cairo أوزان 600, 700, 800, 900 محلياً (أضف أوزان أخرى من public/fonts عند الحاجة)
        │   ├── AppMockupFrame.tsx          # إطار عرض تسجيلات الشاشة القطاعية + callout سفلي مندمج
        │   ├── BrandingOutro.tsx           # شاشة النهاية CTA القطاعية
        │   ├── KineticTypography.tsx       # العناوين المتحركة
        │   ├── SectorHeroVectors.tsx       # فيكتور افتتاحي لكل قطاع
        │   ├── SectorHookVisual.tsx        # واجهة Hook لكل قطاع
        │   └── promo/
        │       ├── DeviceMockups.tsx       # LaptopMockup (Space-Gray Matte) + SmartphoneMockup + RafiqAnalyticsScreen
        │       ├── PromoCallouts.tsx       # AmbientMotionBackdrop, WaveBackdrop, RoundedCalloutBar, CircularFeatureBadge, StackedRectBar
        │       └── VectorScenes.tsx        # مشاهد البرومو (StoreReceptionScene + مشاهد SVG للترقية المستمرة)
        ├── compositions/
        │   ├── RafiqPromo72s.tsx           # الفيديو التعريفي الرئيسي (1920x1080)
        │   └── ShortAdTemplate.tsx         # قالب الإعلانات العشرة (9:16 و 16:9)
        └── data/
            ├── promoAudioManifest.json     # أطوال ومصادر مقاطع البرومو
            ├── audioManifestEgy.json       # أطوال ومصادر الـ 35 مقطع قطاعات
            ├── campaigns.ts                # بيانات وحملات الـ 10 إعلانات القطاعية (مع safeRate لمزامنة التسجيل مع الصوت)
            └── promoConfig.ts              # نصوص وبيانات CTA للبرومو
```

---

## 2. دليل الاستخدام الفعلي للسكربتات والأدوات

### أ) إنتاج الصوت عبر `aistudio.google.com` ومعالجته
- **للفيديو الرئيسي (البرومو):**
  1. جهّز المقاطع في `AI_STUDIO_PROMO_SCRIPT.md` بالتشكيل الذكي والوقفات.
  2. ولّد المقاطع من `aistudio.google.com/generate-speech` (باستخدام الصوت `Mako` أو `Enzo` ونموذج `gemini-3.8-flash-tts`)، احفظها داخل `remotion/public/vo_aistudio/` بالأسماء `s1_hook.wav` .. `s9_cta.wav` (أو مرر `GEMINI_API_KEY`).
  3. شغّل: `python video_generator\apply_aistudio_promo_voice.py --speed 1.05 --render`
- **للإعلانات القطاعية الـ 10:**
  - شغّل `python video_generator\generate_sector_aistudio_voices.py --voice Mako --speed 1.05` (يستفيد من `--clean-tails` لتنظيف أي خشة نهاية مقطع عبر `detect_tail_burst_cut` و `clean_mp3_tail_burst`).
- **قاعدة إزالة الخشولة (Anti-Crackle Invariant):**
  أي مسار معالجة MP3 جديد أو تحديث على `apply_aistudio_promo_voice.py` يجب أن يطبّق:
  1. `silenceremove` للبداية والنهاية.
  2. `atempo=1.05` و `loudnorm=I=-14:TP=-1.5:LRA=6`.
  3. قص أي ذيل ضوضائي بعد انتهاء النطق + `afade=t=out` (35–50ms) + `apad=pad_dur=0.14` قبل حفظ الـ MP3.

### ب) تسجيل شاشات رفيق الحقيقية (`capture_sector_walkthroughs.py`)
- لا ترسم شاشة POS بديلة إذا كانت الشاشة موجودة في `frontend/`!
- شغّل خادم الواجهة محلياً على المنفذ `5173` ثم نفّذ `python video_generator\capture_sector_walkthroughs.py`.
- عند تحديث التسجيل:
  - استخدم حركة مؤشر سلسة (`cubic-bezier(0.22, 1, 0.36, 1)`) مع موجة ضغط مرئية عند النقر (`__CLICK_ANIM`), وتأكد أن المؤشر كبير ومقروء بوضوح عند تصغيره في الفيديو العمودي.
  - حدّث `clipTotalFrames` في `src/data/campaigns.ts` داخل دالة `safeRate(clipTotalFrames, startFrom, durFrames)` بعد إعادة تسجيل أي فيديو capture لضمان تطابق سرعة العرض مع مدة التعليق الصوتي حتى ذروة الميزة.

### ج) استخدام `@remotion/lottie` و `@remotion/rive` في Remotion
- انسخ ملفات `.json`/`.lottie` أو `.riv` محلياً داخل `remotion/public/lottie/` أو `remotion/public/rive/` (ممنوع الروابط الخارجية وقت الرندر).
- **نمط `@remotion/lottie` الآمن:**
  ```tsx
  import { Lottie, type LottieAnimationData, getLottieMetadata } from '@remotion/lottie';
  import { useEffect, useState } from 'react';
  import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';
  // استخدم delayRender() + fetch(staticFile('lottie/item.json')) + continueRender(handle)
  // واحسب مدة التسلسل بـ getLottieMetadata(data).durationInSeconds * fps
  ```
- **نمط `@remotion/rive` الآمن:**
  ```tsx
  import { RemotionRiveCanvas } from '@remotion/rive';
  import { staticFile } from 'remotion';
  // <RemotionRiveCanvas src={staticFile('rive/character.riv')} enableRiveAssetCdn={false} style={{ width, height }} />
  ```

### د) قوالب التوجيه لـ `image-generator` (مظهر استوديو بدون طابع AI)
عند استدعاء الـ `image-generator` لأي مشهد:
```text
Editorial commercial studio vector illustration for an Egyptian retail/POS software film.
Subject & Action: [وصف تفصيلي للقطة والأشخاص بملامح تشريحية طبيعية وملابس مرتبة، أيدي من 5 أصابع ممسكة بالأدوات بواقعية].
Art Direction: Modern Stripe Press / Headspace / Behance motion keyframe aesthetic — clean architectural perspective, layered foreground/midground/background depth, subtle matte grain, soft ambient floor and counter shadows, warm brass pendant light halos (#FEF08A) balanced with deep Rafiq emerald architecture (#00372D, #004D3F) and natural warm oak counters.
Layout Constraint: Leave clean unobscured negative space on the [top-right / left third] for Arabic motion callout overlays. Keep all shop signs, monitor displays, and price tags completely blank/minimal light shapes with ZERO text, ZERO numbers, ZERO Arabic/English glyphs, and ZERO logos.
Forbidden: NO glossy plastic 3D blobs, NO neon purple sci-fi lighting, NO circle-head emoji characters, NO stark white sterile studio voids.
Ratio: 16:9 (أو 9:16 للفيديو العمودي).
```

---

## 3. أوامر الرندر والتحقق السريعة (Verification Runbook)

```powershell
# 1. التحقق من خلو TypeScript من أي خطأ (من داخل video_generator/remotion)
npx tsc --noEmit

# 2. رندر إطارات فحص ثابتة قبل الرندر الكامل
npx remotion still src/index.ts rafiq-promo-72s out/_qa_f0.png --frame=0 --gl=angle
npx remotion still src/index.ts rafiq-promo-72s out/_qa_mid.png --frame=540 --gl=angle

# 3. رندر الفيديو الرئيسي أو القطاعات
npm run render:promo
# أو للإعلانات القطاعية:
npm run render:all
# أو حملة محددة:
npx remotion render src/index.ts vertical-sm-barcode-speed out/vertical-sm-barcode-speed.mp4 --gl=angle

# 4. فحص الفيديو والصوت بـ ffmpeg (تحقق أن الـ MP4 سليم والصوت بين -18dB و -13dB بدون Peak clipping)
ffmpeg -i out/rafiq-promo-72s.mp4 -hide_banner
ffmpeg -i out/rafiq-promo-72s.mp4 -af "volumedetect" -f null -
```
*(امسح أي صور `_qa_*.png` المؤقتة بعد مراجعتها بصرياً عبر `read_file` حتى لا تتراكم في `out/`).*
