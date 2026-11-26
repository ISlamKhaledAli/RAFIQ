@echo off
chcp 65001 >nul
title رفيق POS — محرك إنتاج فيديوهات الإعلانات بـ Remotion

echo ==============================================================
echo     رفيق POS — استوديو إنتاج فيديوهات الإعلانات (Remotion)
echo ==============================================================
echo.
echo [1] فتح استوديو المعاينة الحية لـ Remotion (Preview Studio)
echo [2] رندر وتصدير جميع الإعلانات القصيرة الرأسية (9:16 TikTok / Reels)
echo [3] رندر إعلان السوبرماركت والبقالة (Supermarket Speed)
echo [4] رندر إعلان المطاعم والكافيهات (Restaurant & Cafe)
echo [5] رندر إعلان الصيدليات والمراكز الطبية (Pharmacy Clinical)
echo [6] رندر إعلان محلات الملابس والأحذية (Clothing Matrix)
echo [7] رندر إعلان الإدارة وتقفيل الخزينة Z-Report (Management)
echo [8] إعادة توليد التعليق الصوتي المقسم لكل مشهد (Edge-TTS Voiceovers)
echo [9] إعادة تسجيل شاشات البرنامج الحقيقية لكل القطاعات (Playwright Captures)
echo [10] رندر الفيديو الترويجي الشامل 72 ثانية أفقي (16:9 2D Motion Graphics)
echo [0] خروج
echo.
set /p opt="اختر رقم العملية [0-10]: "

cd /d "%~dp0\video_generator\remotion"

if "%opt%"=="1" (
    echo.
    echo جاري تشغيل سيرفر المعاينة الحية لـ Remotion...
    npm run preview
    goto end
)
if "%opt%"=="2" (
    echo.
    echo جاري رندر وتصدير كافة الإعلانات...
    npm run render:all
    goto done
)
if "%opt%"=="3" (
    npm run render:supermarket
    goto done
)
if "%opt%"=="4" (
    npm run render:restaurant
    goto done
)
if "%opt%"=="5" (
    npm run render:pharmacy
    goto done
)
if "%opt%"=="6" (
    npm run render:clothing
    goto done
)
if "%opt%"=="7" (
    npm run render:management
    goto done
)
if "%opt%"=="8" (
    cd /d "%~dp0"
    python -u video_generator\generate_per_scene_voiceovers.py
    goto done
)
if "%opt%"=="9" (
    cd /d "%~dp0"
    python -u video_generator\capture_sector_walkthroughs.py
    goto done
)
if "%opt%"=="10" (
    echo.
    echo جاري رندر الفيديو الترويجي الشامل 16:9 (rafiq-promo-72s)...
    npm run render:promo
    goto done
)

:done
echo.
echo ==============================================================
echo     تمت العملية بنجاح! الفيديوهات في: video_generator\remotion\out
echo ==============================================================
pause

:end
