import os
import subprocess
import shutil

SCRIPTS = {
    "supermarket-speed.mp3": (
        "الكاشير عندك بيعطل الزباين في وقت الذروة؟ "
        "طابور السوبرماركت انتهى مع رفيق POS. "
        "اضرب الباركود بدون ما تقلب لغة المفاتيح، الصنف ينزل في السلة فوراً. "
        "واقرا باركود الميزان بالمليم للجبن واللحوم. "
        "ولو الزبون نسي فلوسه، علق الفاتورة بـ F6 في ثانية واخدم غيره. "
        "رفيق POS، أسرع كاشير لسوبرماركتك. اطلب نسختك التجريبية الآن."
    ),
    "restaurant-tables.mp3": (
        "أوردرات الصالة بتلخبطك وبونات المطبخ بتضيع؟ "
        "نظم مطعمك باحترافية مع رفيق POS. "
        "خريطة طاولات تفاعلية حية، انقل الزبون وادمج الحسابات بلمسة واحدة. "
        "واطبع فوراً للمطبخ والبار مع أدق الإضافات والملاحظات. "
        "ومع إدارة الديليفري وتجزئة الشيك، مطعمك في أمان تام. "
        "رفيق POS، سيستم المطاعم الأقوى. اطلب نسختك الآن."
    ),
    "pharmacy-clinical.mp3": (
        "الصنف ناقص والزبون هيسيب الصيدلية ويمشي؟ "
        "مع رفيق POS، البدائل بالمادة الفعالة بتظهرلك في ثانية وتنقذ مبيعاتك. "
        "ومع المحرك السريري، النظام يحذرك فوراً من أي تفاعل دوائي خطير بالسلة لحماية المريض. "
        "وتتبع دقيق للباتشات وتواريخ الصلاحية بدون أي رواكد. "
        "رفيق POS، أمان المريض ونجاح صيدليتك. احصل على نسختك الآن."
    ),
    "clothing-matrix.mp3": (
        "بتضيع ساعات في إدخال مقاسات وألوان الملابس؟ "
        "مع رفيق POS، مصفوفة المقاسات والألوان بتتولد بضغطة زر واحدة. "
        "صمم واطبع تيكت الملابس بباركود مستقل لكل مقاس ولون. "
        "واعمل جرد فوري لمخزنك بالباركود واكتشف أي نواقص بثوانٍ. "
        "رفيق POS، سيستم محلات الملابس والأحذية الأسهل والأشيك. اطلب نسختك الآن."
    ),
    "management-zreport.mp3": (
        "الدرج فيه عجز والكاشير بيقول الحساب تمام؟ "
        "مع رفيق POS، إقفال الوردية ومطابقة الخزينة Z-Report بيكشفلك أي فرق بالمليم. "
        "وسجل تفصيلي لحسابات الآجل وسندات القبض لكل عميل. "
        "وشغال بثبات وسرعة خارقة على أقدم جهاز عندك من ويندوز 7 بدون اشتراك شهري. "
        "رفيق POS، رفيق نجاح متجرك."
    )
}

VOICE = "ar-EG-ShakirNeural"
OUT_DIR_1 = os.path.abspath("video_generator/voiceovers")
OUT_DIR_2 = os.path.abspath("video_generator/remotion/public/voiceovers")

os.makedirs(OUT_DIR_1, exist_ok=True)
os.makedirs(OUT_DIR_2, exist_ok=True)

def generate_voiceovers():
    print("🎙️ Generating Edge-TTS Commercial Voiceovers...")
    for filename, text in SCRIPTS.items():
        out_path1 = os.path.join(OUT_DIR_1, filename)
        out_path2 = os.path.join(OUT_DIR_2, filename)
        print(f"  -> Synthesizing: {filename}...")
        
        cmd = [
            "edge-tts",
            "--voice", VOICE,
            "--rate", "+12%",
            "--text", text,
            "--write-media", out_path1
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
        if res.returncode == 0 and os.path.exists(out_path1):
            shutil.copyfile(out_path1, out_path2)
            size_kb = os.path.getsize(out_path1) / 1024
            print(f"     ✅ Success! ({size_kb:.1f} KB)")
        else:
            print(f"     ❌ Failed: {res.stderr}")

    print("\n✨ All voiceovers generated and synced to remotion/public/voiceovers!")

if __name__ == "__main__":
    generate_voiceovers()
