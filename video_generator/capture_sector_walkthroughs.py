import os
import sys
import json
import time
import shutil
import subprocess
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
sys.stderr.reconfigure(encoding='utf-8')

FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
TEMP_DIR = os.path.abspath("video_generator/renders/temp_captures")
OUT_DIR = os.path.abspath("video_generator/remotion/public/captures")
os.makedirs(TEMP_DIR, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)

# Clean old temp recordings
for f in os.listdir(TEMP_DIR):
    try:
        os.remove(os.path.join(TEMP_DIR, f))
    except Exception:
        pass

APP_URL = "http://localhost:5173"

# Oversized High-Contrast Rafiq Cursor + Click Ripple + Target Focus Ring
CURSOR_JS = """
(function() {
  if (document.getElementById('__rafiq_demo_cursor')) return;
  const cursor = document.createElement('div');
  cursor.id = '__rafiq_demo_cursor';
  cursor.innerHTML = `
    <div id="__rafiq_cursor_ripple" style="position:absolute; top:-20px; left:-20px; width:64px; height:64px; border-radius:50%; border:4px solid #00e599; background:rgba(0,229,153,0.18); opacity:0; pointer-events:none;"></div>
    <svg id="__rafiq_cursor_arrow" width="54" height="54" viewBox="0 0 24 24" fill="none" style="transform-origin: 21% 14%; filter: drop-shadow(0 8px 18px rgba(0,0,0,0.55)); transition: transform 0.14s cubic-bezier(0.22, 1, 0.36, 1);">
      <path d="M5.5 3.2L18.5 13.5L12.5 14.5L16 21L13.5 22.2L10 15.7L6 19.5V3.2Z" fill="#002b22" stroke="#00e599" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M6.8 5.4L15.4 12.6L11.2 13.4L14.2 19.4" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>
    </svg>
  `;
  cursor.style.position = 'fixed';
  cursor.style.top = '0px';
  cursor.style.left = '0px';
  cursor.style.marginLeft = '-11px';
  cursor.style.marginTop = '-7px';
  cursor.style.pointerEvents = 'none';
  cursor.style.zIndex = '9999999';
  cursor.style.transition = 'transform 0.48s cubic-bezier(0.22, 1, 0.36, 1)';
  cursor.style.transform = 'translate(640px, 860px)';
  document.body.appendChild(cursor);

  const highlight = document.createElement('div');
  highlight.id = '__rafiq_target_halo';
  highlight.style.cssText = 'position:fixed; pointer-events:none; z-index:9999990; border:3px solid #00e599; border-radius:12px; box-shadow:0 0 0 4px rgba(0,229,153,0.22), 0 8px 24px rgba(0,109,65,0.25); opacity:0; transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);';
  document.body.appendChild(highlight);

  window.__MOVE_CURSOR = function(x, y, box) {
    cursor.style.transform = `translate(${x}px, ${y}px)`;
    if (box) {
      highlight.style.left = (box.x - 3) + 'px';
      highlight.style.top = (box.y - 3) + 'px';
      highlight.style.width = (box.width + 6) + 'px';
      highlight.style.height = (box.height + 6) + 'px';
      highlight.style.opacity = '0.92';
    } else {
      highlight.style.opacity = '0';
    }
  };
  window.__CLICK_ANIM = function() {
    const arrow = document.getElementById('__rafiq_cursor_arrow');
    if (arrow) {
      arrow.style.transform = 'scale(0.84)';
      setTimeout(() => { arrow.style.transform = 'scale(1)'; }, 140);
    }
    const ripple = document.getElementById('__rafiq_cursor_ripple');
    if (!ripple) return;
    ripple.style.transition = 'none';
    ripple.style.transform = 'scale(0.25)';
    ripple.style.opacity = '1';
    requestAnimationFrame(() => {
      ripple.style.transition = 'all 0.44s cubic-bezier(0.16, 1, 0.3, 1)';
      ripple.style.transform = 'scale(2.15)';
      ripple.style.opacity = '0';
      setTimeout(() => { highlight.style.opacity = '0'; }, 380);
    });
  };
})();
"""

def build_sector_init_script(sector: str) -> str:
    """
    Injects sector-specific catalog, feature flags, tables, drug interactions,
    alternatives, batches, and variants directly into window.__RAFIQ_SECTOR_OVERRIDE__.
    """
    now_iso = "2026-11-24T19:00:00.000Z"

    store_names = {
        "supermarket": "سوبرماركت البركة",
        "restaurant": "مطعم وكافيه رفيق",
        "pharmacy": "صيدلية الشفاء الحديثة",
        "clothing": "أزياء رفيق للملابس",
        "management": "أسواق النيل الحديثة",
    }

    flags_by_sector = {
        "supermarket": {
            "feature_scale_weight": True, "feature_credit_debts": True, "feature_fast_buttons": True,
            "feature_taxes": False, "feature_expiry_dates": True, "feature_multi_units": True,
            "feature_matrix_variants": False, "feature_pos_digital_payments": True,
            "feature_pharmacy": False, "feature_cafe_restaurant": False,
        },
        "restaurant": {
            "feature_scale_weight": False, "feature_credit_debts": True, "feature_fast_buttons": True,
            "feature_taxes": False, "feature_expiry_dates": False, "feature_multi_units": False,
            "feature_matrix_variants": False, "feature_pos_digital_payments": True,
            "feature_cafe_restaurant": True, "feature_table_management": True,
            "feature_kitchen_printer": True, "feature_item_modifiers": True,
            "feature_delivery_management": True, "feature_manufacturing_recipes": True,
            "feature_pharmacy": False,
        },
        "pharmacy": {
            "feature_scale_weight": False, "feature_credit_debts": True, "feature_fast_buttons": True,
            "feature_taxes": False, "feature_expiry_dates": True, "feature_multi_units": True,
            "feature_loose_selling": True, "feature_batch_pricing": True,
            "feature_shelf_locations": True, "feature_shortage_book": True,
            "feature_pharmacy": True, "feature_pharma_alternatives": True,
            "feature_controlled_drugs": True, "feature_prescriptions": True,
            "feature_patient_profiles": True, "feature_insurance": True,
            "feature_drug_interactions": True, "feature_pos_digital_payments": True,
            "feature_cafe_restaurant": False,
        },
        "clothing": {
            "feature_scale_weight": False, "feature_credit_debts": True, "feature_fast_buttons": False,
            "feature_taxes": False, "feature_expiry_dates": False, "feature_multi_units": False,
            "feature_matrix_variants": True, "feature_pos_digital_payments": True,
            "feature_pharmacy": False, "feature_cafe_restaurant": False,
        },
        "management": {
            "feature_scale_weight": True, "feature_credit_debts": True, "feature_fast_buttons": True,
            "feature_taxes": True, "feature_expiry_dates": True, "feature_multi_units": True,
            "feature_matrix_variants": False, "feature_pos_digital_payments": True,
            "feature_pharmacy": False, "feature_cafe_restaurant": False,
        },
    }

    catalogs = {
        "supermarket": [
            {"id": "sm_1", "name": "لبن جهينة كامل الدسم 1 لتر", "barcode": "6223001234567", "barcodes": ["6223001234567"], "pricePiasters": 4200, "costPiasters": 3400, "stockQuantityMilli": 85000, "unit": "piece", "categoryName": "ألبان وأجبان", "salesCount": 95, "isActive": True},
            {"id": "sm_2", "name": "شاي العروسة ناعم 250 جم", "barcode": "6224005544332", "barcodes": ["6224005544332"], "pricePiasters": 5500, "costPiasters": 4600, "stockQuantityMilli": 42000, "unit": "piece", "categoryName": "مشروبات وسلع", "salesCount": 88, "isActive": True},
            {"id": "sm_3", "name": "أرز مصري فاخر 1 كجم", "barcode": "6221009876543", "barcodes": ["6221009876543"], "pricePiasters": 3500, "costPiasters": 2800, "stockQuantityMilli": 120000, "unit": "piece", "categoryName": "بقوليات ومعلبات", "salesCount": 76, "isActive": True},
            {"id": "sm_4", "name": "زيت عافية ذرة 800 مل", "barcode": "6221004455667", "barcodes": ["6221004455667"], "pricePiasters": 9800, "costPiasters": 8400, "stockQuantityMilli": 36000, "unit": "piece", "categoryName": "بقوليات ومعلبات", "salesCount": 64, "isActive": True},
            {"id": "sm_5", "name": "جبنة رومي قديمة كجم", "barcode": "2000000001001", "barcodes": ["2000000001001"], "pricePiasters": 28000, "costPiasters": 24000, "stockQuantityMilli": 18500, "unit": "kg", "categoryName": "ألبان وأجبان", "salesCount": 52, "isActive": True},
            {"id": "sm_6", "name": "طماطم بلدي طازجة", "barcode": "FAST-TOMATO-01", "barcodes": ["FAST-TOMATO-01"], "pricePiasters": 1500, "costPiasters": 1000, "stockQuantityMilli": 40000, "unit": "kg", "categoryName": "خضروات وفواكه", "salesCount": 49, "isActive": True},
            {"id": "sm_7", "name": "مياه معدنية نستله 1.5 لتر", "barcode": "6221001122334", "barcodes": ["6221001122334"], "pricePiasters": 1000, "costPiasters": 750, "stockQuantityMilli": 200000, "unit": "piece", "categoryName": "مشروبات وسلع", "salesCount": 110, "isActive": True},
            {"id": "sm_8", "name": "نسكافيه كلاسيك 100 جم", "barcode": "6223009988771", "barcodes": ["6223009988771"], "pricePiasters": 14500, "costPiasters": 12000, "stockQuantityMilli": 25000, "unit": "piece", "categoryName": "مشروبات وسلع", "salesCount": 41, "isActive": True},
        ],
        "restaurant": [
            {"id": "rs_1", "name": "برجر لحم كلاسيك دبل", "barcode": "RS-101", "barcodes": ["RS-101"], "pricePiasters": 16500, "costPiasters": 9500, "stockQuantityMilli": 100000, "unit": "piece", "categoryName": "برجر ومشويات", "salesCount": 140, "isActive": True, "hasModifiers": True},
            {"id": "rs_2", "name": "بيتزا مارجريتا كبير", "barcode": "RS-102", "barcodes": ["RS-102"], "pricePiasters": 18500, "costPiasters": 9000, "stockQuantityMilli": 100000, "unit": "piece", "categoryName": "بيتزا إيطالي", "salesCount": 115, "isActive": True, "hasModifiers": True},
            {"id": "rs_3", "name": "وجبة شاورما فراخ سوري", "barcode": "RS-103", "barcodes": ["RS-103"], "pricePiasters": 13500, "costPiasters": 7500, "stockQuantityMilli": 100000, "unit": "piece", "categoryName": "وجبات سريعة", "salesCount": 98, "isActive": True},
            {"id": "rs_4", "name": "آيس كراميل ماكياتو", "barcode": "RS-104", "barcodes": ["RS-104"], "pricePiasters": 7500, "costPiasters": 2800, "stockQuantityMilli": 100000, "unit": "piece", "categoryName": "مشروبات وقهوة", "salesCount": 130, "isActive": True, "hasModifiers": True},
            {"id": "rs_5", "name": "بطاطس فرايز بجبنة الشيدر", "barcode": "RS-105", "barcodes": ["RS-105"], "pricePiasters": 6500, "costPiasters": 2500, "stockQuantityMilli": 100000, "unit": "piece", "categoryName": "مقبلات", "salesCount": 88, "isActive": True},
            {"id": "rs_6", "name": "عصير مانجو فريش", "barcode": "RS-106", "barcodes": ["RS-106"], "pricePiasters": 5500, "costPiasters": 2200, "stockQuantityMilli": 100000, "unit": "piece", "categoryName": "مشروبات وقهوة", "salesCount": 76, "isActive": True},
        ],
        "pharmacy": [
            {"id": "ph_1", "name": "أوجمنتين 1 جم (14 قرص)", "barcode": "6224001010101", "barcodes": ["6224001010101"], "pricePiasters": 13800, "costPiasters": 10500, "stockQuantityMilli": 18000, "unit": "علبة", "categoryName": "مضادات حيوية", "salesCount": 92, "isActive": True, "hasBatches": True, "nearestExpiryDate": "2027-08-15", "scientificName": "Amoxicillin 875mg + Clavulanic Acid 125mg"},
            {"id": "ph_2", "name": "بانادول إكسترا (24 قرص)", "barcode": "6224002020202", "barcodes": ["6224002020202"], "pricePiasters": 5200, "costPiasters": 3900, "stockQuantityMilli": 45000, "unit": "علبة", "categoryName": "مسكنات", "salesCount": 150, "isActive": True, "hasBatches": True, "nearestExpiryDate": "2027-11-01", "scientificName": "Paracetamol 500mg + Caffeine 65mg"},
            {"id": "ph_3", "name": "ماريفان 5 مجم (وارفارين)", "barcode": "6224003030303", "barcodes": ["6224003030303"], "pricePiasters": 4800, "costPiasters": 3600, "stockQuantityMilli": 14000, "unit": "علبة", "categoryName": "أدوية القلب والسيولة", "salesCount": 42, "isActive": True, "hasBatches": True, "nearestExpiryDate": "2026-12-12", "scientificName": "Warfarin Sodium 5mg"},
            {"id": "ph_4", "name": "أسبرين بروتيكت 100 مجم", "barcode": "6224004040404", "barcodes": ["6224004040404"], "pricePiasters": 3600, "costPiasters": 2700, "stockQuantityMilli": 60000, "unit": "علبة", "categoryName": "أدوية القلب والسيولة", "salesCount": 110, "isActive": True, "hasBatches": True, "nearestExpiryDate": "2027-05-20", "scientificName": "Acetylsalicylic Acid 100mg"},
            {"id": "ph_5", "name": "كونكور 5 مجم (30 قرص)", "barcode": "6224005050505", "barcodes": ["6224005050505"], "pricePiasters": 7800, "costPiasters": 5900, "stockQuantityMilli": 32000, "unit": "علبة", "categoryName": "الضغط والقلب", "salesCount": 88, "isActive": True, "hasBatches": True, "nearestExpiryDate": "2028-01-10", "scientificName": "Bisoprolol Fumarate 5mg"},
            {"id": "ph_6", "name": "فولتارين 50 مجم أقراص", "barcode": "6224006060606", "barcodes": ["6224006060606"], "pricePiasters": 4500, "costPiasters": 3400, "stockQuantityMilli": 22000, "unit": "علبة", "categoryName": "مسكنات", "salesCount": 65, "isActive": True, "hasBatches": True, "nearestExpiryDate": "2026-12-08", "scientificName": "Diclofenac Sodium 50mg"},
        ],
        "clothing": [
            {"id": "cl_1", "name": "قميص كاجوال أكسفورد — كحلي XL", "barcode": "6227008899001", "barcodes": ["6227008899001"], "pricePiasters": 45000, "costPiasters": 27000, "stockQuantityMilli": 18000, "unit": "قطعة", "categoryName": "ملابس رجالي", "salesCount": 44, "isActive": True, "hasVariants": True, "variantsCount": 8},
            {"id": "cl_2", "name": "بنطلون جينز سليم فيت — أزرق 32", "barcode": "6227008899002", "barcodes": ["6227008899002"], "pricePiasters": 58000, "costPiasters": 35000, "stockQuantityMilli": 24000, "unit": "قطعة", "categoryName": "ملابس رجالي", "salesCount": 38, "isActive": True, "hasVariants": True, "variantsCount": 6},
            {"id": "cl_3", "name": "تيشيرت بولو قطن 100% — أبيض L", "barcode": "6227008899003", "barcodes": ["6227008899003"], "pricePiasters": 32000, "costPiasters": 18000, "stockQuantityMilli": 35000, "unit": "قطعة", "categoryName": "تيشيرتات", "salesCount": 62, "isActive": True, "hasVariants": True, "variantsCount": 12},
            {"id": "cl_4", "name": "سنيكرز رياضي جلد — أسود 43", "barcode": "6227008899004", "barcodes": ["6227008899004"], "pricePiasters": 85000, "costPiasters": 52000, "stockQuantityMilli": 12000, "unit": "زوج", "categoryName": "أحذية وحقائب", "salesCount": 29, "isActive": True, "hasVariants": True, "variantsCount": 10},
        ],
        "management": [
            {"id": "sm_1", "name": "لبن جهينة كامل الدسم 1 لتر", "barcode": "6223001234567", "barcodes": ["6223001234567"], "pricePiasters": 4200, "costPiasters": 3400, "stockQuantityMilli": 85000, "unit": "piece", "categoryName": "ألبان وأجبان", "salesCount": 95, "isActive": True},
        ],
    }

    tables_data = [
        {"id": "tbl_1", "name": "طاولة 1", "zoneName": "الصالة الداخلية", "capacity": 4, "status": "occupied", "waiterName": "أحمد", "guestsCount": 3, "openedAt": now_iso, "displayOrder": 1, "isActive": True, "currentTotalPiasters": 46500, "itemsCount": 4, "cartJson": json.dumps([{"productId": "rs_1", "productName": "برجر لحم كلاسيك دبل", "quantityMilli": 2000, "unitPricePiasters": 16500, "totalPiasters": 33000, "unit": "piece"}, {"productId": "rs_4", "productName": "آيس كراميل ماكياتو", "quantityMilli": 2000, "unitPricePiasters": 7500, "totalPiasters": 15000, "unit": "piece"}], ensure_ascii=False)},
        {"id": "tbl_2", "name": "طاولة 2", "zoneName": "الصالة الداخلية", "capacity": 2, "status": "available", "waiterName": None, "guestsCount": 0, "openedAt": None, "displayOrder": 2, "isActive": True, "currentTotalPiasters": 0, "itemsCount": 0},
        {"id": "tbl_3", "name": "VIP عائلات 3", "zoneName": "الصالة الداخلية", "capacity": 6, "status": "occupied", "waiterName": "كريم", "guestsCount": 5, "openedAt": now_iso, "displayOrder": 3, "isActive": True, "currentTotalPiasters": 68500, "itemsCount": 5, "cartJson": json.dumps([{"productId": "rs_2", "productName": "بيتزا مارجريتا كبير", "quantityMilli": 2000, "unitPricePiasters": 18500, "totalPiasters": 37000, "unit": "piece"}, {"productId": "rs_3", "productName": "وجبة شاورما فراخ سوري", "quantityMilli": 2000, "unitPricePiasters": 13500, "totalPiasters": 27000, "unit": "piece"}], ensure_ascii=False)},
        {"id": "tbl_4", "name": "طاولة 4", "zoneName": "الصالة الداخلية", "capacity": 4, "status": "bill_printed", "waiterName": "أحمد", "guestsCount": 4, "openedAt": now_iso, "displayOrder": 4, "isActive": True, "currentTotalPiasters": 32000, "itemsCount": 3},
        {"id": "tbl_5", "name": "تراس 1", "zoneName": "التراس الخارجي", "capacity": 4, "status": "available", "waiterName": None, "guestsCount": 0, "openedAt": None, "displayOrder": 5, "isActive": True, "currentTotalPiasters": 0, "itemsCount": 0},
        {"id": "tbl_6", "name": "تراس 2", "zoneName": "التراس الخارجي", "capacity": 4, "status": "occupied", "waiterName": "محمد", "guestsCount": 2, "openedAt": now_iso, "displayOrder": 6, "isActive": True, "currentTotalPiasters": 21000, "itemsCount": 2},
    ]

    modifiers_data = [
        {
            "id": "mg_size",
            "name": "إضافات وتخصيص الوجبة",
            "selectionType": "multiple",
            "isRequired": False,
            "minSelections": 0,
            "maxSelections": 4,
            "displayOrder": 1,
            "isActive": True,
            "options": [
                {"id": "opt_cheese", "groupId": "mg_size", "name": "إضافة جبنة شيدر سايحة", "extraPricePiasters": 2000, "costPiasters": 1000, "linkedQtyMilli": 0, "isDefault": False, "displayOrder": 1, "isActive": True},
                {"id": "opt_jalapeno", "groupId": "mg_size", "name": "هالبينو حار", "extraPricePiasters": 1000, "costPiasters": 400, "linkedQtyMilli": 0, "isDefault": False, "displayOrder": 2, "isActive": True},
                {"id": "opt_no_onion", "groupId": "mg_size", "name": "بدون بصل", "extraPricePiasters": 0, "costPiasters": 0, "linkedQtyMilli": 0, "isDefault": False, "displayOrder": 3, "isActive": True},
                {"id": "opt_ranch", "groupId": "mg_size", "name": "صوص رانش إكسترا", "extraPricePiasters": 1500, "costPiasters": 600, "linkedQtyMilli": 0, "isDefault": False, "displayOrder": 4, "isActive": True},
            ]
        }
    ]

    alternatives_data = {
        "originalProductId": "ph_1",
        "originalProductName": "أوجمنتين 1 جم (14 قرص)",
        "originalScientificName": "Amoxicillin 875mg + Clavulanic Acid 125mg",
        "originalPricePiasters": 13800,
        "tier1IdenticalGenerics": [
            {"productId": "ph_alt_1", "name": "هاي بيوتك 1 جم (14 قرص)", "productName": "هاي بيوتك 1 جم (14 قرص)", "barcode": "6224009911001", "scientificName": "Amoxicillin 875mg + Clavulanic Acid 125mg", "dosageFormName": "أقراص مغلفة", "manufacturerName": "آمون للأدوية", "pricePiasters": 11500, "stockQuantityMilli": 24000, "unit": "علبة", "matchTier": 1, "matchReason": "نفس المادة الفعالة والتركيز والشكل الصيدلي (أوفر بـ 23 ج.م)", "priceDifferencePiasters": -2300},
            {"productId": "ph_alt_2", "name": "كيورام 1 جم (14 قرص)", "productName": "كيورام 1 جم (14 قرص)", "barcode": "6224009911002", "scientificName": "Amoxicillin 875mg + Clavulanic Acid 125mg", "dosageFormName": "أقراص مغلفة", "manufacturerName": "ساندوز", "pricePiasters": 12200, "stockQuantityMilli": 15000, "unit": "علبة", "matchTier": 1, "matchReason": "نفس المادة الفعالة والتركيز 100%", "priceDifferencePiasters": -1600},
            {"productId": "ph_alt_3", "name": "ميجاموكس 1 جم (14 قرص)", "productName": "ميجاموكس 1 جم (14 قرص)", "barcode": "6224009911003", "scientificName": "Amoxicillin 875mg + Clavulanic Acid 125mg", "dosageFormName": "أقراص مغلفة", "manufacturerName": "جلفار", "pricePiasters": 12900, "stockQuantityMilli": 9000, "unit": "علبة", "matchTier": 1, "matchReason": "مثيل مطابق متوفر في الرف A-12", "priceDifferencePiasters": -900},
        ],
        "tier2DifferentForms": [],
        "tier3DifferentStrengths": [],
        "tier4TherapeuticAlternatives": [],
    }

    ddi_conflict_data = {
        "hasInteractions": True,
        "maxSeverity": "severe",
        "requiresOverride": True,
        "checkedPairsCount": 1,
        "conflicts": [
            {
                "interactionId": "ddi_warfarin_aspirin",
                "productAId": "ph_3",
                "productAName": "ماريفان 5 مجم (وارفارين)",
                "activeIngredientA": "Warfarin Sodium",
                "productBId": "ph_4",
                "productBName": "أسبرين بروتيكت 100 مجم",
                "activeIngredientB": "Acetylsalicylic Acid",
                "severity": "severe",
                "mechanismAr": "تثبيط تراكم الصفائح الدموية مع مضادات التجلط يضاعف تأثير السيولة.",
                "clinicalRiskAr": "خطر مرتفع جداً لحدوث نزيف معدي أو داخلي حاد للمريض.",
                "recommendationAr": "مراجعة الطبيب المعالج فوراً وعدم صرف الصنفين معاً إلا بتوثيق طبي.",
                "alternativeAr": "باراسيتامول (بانادول) كبديل مسكن آمن حسب استشارة الطبيب"
            }
        ]
    }

    batches_data = [
        {"id": "b_1", "productId": "ph_3", "productName": "ماريفان 5 مجم (وارفارين)", "batchNumber": "BN-2026-A91", "expiryDate": "2026-12-12", "quantityMilli": 14000, "costPricePiasters": 3600, "sellPricePiasters": 4800, "daysUntilExpiry": 18},
        {"id": "b_2", "productId": "ph_6", "productName": "فولتارين 50 مجم أقراص", "batchNumber": "BN-2026-V12", "expiryDate": "2026-12-08", "quantityMilli": 22000, "costPricePiasters": 3400, "sellPricePiasters": 4500, "daysUntilExpiry": 14},
        {"id": "b_3", "productId": "ph_1", "productName": "أوجمنتين 1 جم (14 قرص)", "batchNumber": "BN-2027-X04", "expiryDate": "2027-08-15", "quantityMilli": 18000, "costPricePiasters": 10500, "sellPricePiasters": 13800, "daysUntilExpiry": 264},
        {"id": "b_4", "productId": "ph_2", "productName": "بانادول إكسترا (24 قرص)", "batchNumber": "BN-2027-P77", "expiryDate": "2027-11-01", "quantityMilli": 45000, "costPricePiasters": 3900, "sellPricePiasters": 5200, "daysUntilExpiry": 342},
    ]

    sector_products = catalogs.get(sector, catalogs["supermarket"])
    sector_flags = flags_by_sector.get(sector, flags_by_sector["supermarket"])
    store_name = store_names.get(sector, "متجر رفيق")

    script = f"""
    (function() {{
      localStorage.setItem('rafiq_first_run_completed', 'true');
      localStorage.setItem('rafiq_guided_tour_completed', 'true');
      localStorage.setItem('rafiq_recovery_code_confirmed', '1');
      localStorage.setItem('rafiq_mock_user_id', 'usr_root_developer');
      localStorage.setItem('rafiq_feature_flags', {json.dumps(json.dumps(sector_flags))});
      localStorage.setItem('rafiq_app_settings', {json.dumps(json.dumps({"store_name": store_name, "receipt_header": store_name}))});

      const SECTOR = {json.dumps(sector)};
      const PRODUCTS = {json.dumps(sector_products, ensure_ascii=False)};
      const TABLES = {json.dumps(tables_data, ensure_ascii=False)};
      const MODIFIERS = {json.dumps(modifiers_data, ensure_ascii=False)};
      const ALTERNATIVES = {json.dumps(alternatives_data, ensure_ascii=False)};
      const DDI_CONFLICT = {json.dumps(ddi_conflict_data, ensure_ascii=False)};
      const BATCHES = {json.dumps(batches_data, ensure_ascii=False)};
      let HELD_SALES = [];

      window.__RAFIQ_SECTOR_OVERRIDE__ = function(action, payload) {{
        if (action === 'settings:getAll') return {{
          store_name: {json.dumps(store_name)},
          receipt_header: {json.dumps(store_name)},
          default_label_paper_size: '38x25',
          label_show_store_name: '1',
          label_show_price: '1',
          label_show_barcode_text: '1'
        }};
        if (action === 'products:getAll') return PRODUCTS;
        if (action === 'variants:generateBatchBarcodes') {{
          const count = Number(payload?.count || 6);
          return Array.from({{ length: count }}, (_, idx) => '6227008899' + String(101 + idx));
        }}
        if (action === 'features:getAll') return {json.dumps(sector_flags)};
        if (action === 'products:getLowStockCount') return {{ count: 0 }};
        if (action === 'products:getLowStock') return {{ products: [], count: 0 }};
        if (action === 'products:getSmartCatalog') return {{ products: PRODUCTS, customQuickItems: [] }};
        if (action === 'products:search') {{
          const q = String(payload?.query || '').trim().toLowerCase();
          const res = !q ? PRODUCTS : PRODUCTS.filter(p => (p.name || '').toLowerCase().includes(q) || (p.barcode || '').toLowerCase().includes(q));
          return {{ products: res, totalCount: res.length }};
        }}
        if (action === 'products:getByExactBarcode') {{
          const code = String(payload?.barcode || '').trim().toLowerCase();
          const found = PRODUCTS.filter(p => (p.barcode || '').toLowerCase() === code || (p.barcodes || []).some(b => b.toLowerCase() === code));
          return {{ products: found }};
        }}
        if (action === 'products:getById') {{
          const id = typeof payload === 'string' ? payload : payload?.id;
          if (id === 'ph_alt_1') return {{ id: 'ph_alt_1', name: 'هاي بيوتك 1 جم (14 قرص)', barcode: '6224009911001', pricePiasters: 11500, costPiasters: 8500, stockQuantityMilli: 24000, unit: 'علبة', isActive: true }};
          if (id === 'ph_alt_2') return {{ id: 'ph_alt_2', name: 'كيورام 1 جم (14 قرص)', barcode: '6224009911002', pricePiasters: 12200, costPiasters: 9200, stockQuantityMilli: 15000, unit: 'علبة', isActive: true }};
          return PRODUCTS.find(p => p.id === id) || PRODUCTS[0];
        }}
        if (action === 'categories:getAll') {{
          const cats = Array.from(new Set(PRODUCTS.map(p => p.categoryName).filter(Boolean)));
          return cats.map((name, i) => ({{ id: 'cat_' + i, name, displayOrder: i }}));
        }}
        if (action === 'tables:getAll') return TABLES;
        if (action === 'tables:open') {{
          const tbl = TABLES.find(t => t.id === payload?.tableId) || TABLES[0];
          tbl.status = 'occupied';
          return tbl;
        }}
        if (action === 'modifiers:getForProduct' || action === 'modifiers:getGroups') return MODIFIERS;
        if (action === 'pharma:findAlternatives' || action === 'pharma:getAlternatives') return ALTERNATIVES;
        if (action === 'ddi:checkCart') {{
          const ids = payload?.productIds || (payload?.items || []).map(i => i.productId) || [];
          const pid = payload?.productId;
          if ((ids.includes('ph_3') && (ids.includes('ph_4') || pid === 'ph_4')) || (ids.includes('ph_4') && pid === 'ph_3')) {{
            return DDI_CONFLICT;
          }}
          return {{ hasInteractions: false, maxSeverity: 'none', requiresOverride: false, conflicts: [], checkedPairsCount: 0 }};
        }}
        if (action === 'inventory:getBatches' || action === 'batches:getAll' || action === 'batches:getByProduct') {{
          if (payload?.productId) return BATCHES.filter(b => b.productId === payload.productId);
          return BATCHES;
        }}
        if (action === 'batch:summary') {{
          return {{
            totalActiveBatches: 4,
            expiringSoonCount: 2,
            expiredCount: 1,
            totalInventoryValuePiasters: 365000
          }};
        }}
        if (action === 'batch:listExpired') {{
          return [
            {{
              id: 'b_exp_1', productId: 'ph_6', productName: 'أموكسيل 500 مجم شراب', barcode: '6224007070707',
              batchNumber: 'BN-2025-E01', expiryDate: '2026-10-15', quantityMilli: 8000, unit: 'زجاجة',
              costPricePiasters: 2800, sellPricePiasters: 3800, daysUntilExpiry: -40, isExpired: true, isExpiringSoon: false
            }}
          ];
        }}
        if (action === 'batch:listExpiring') {{
          return BATCHES.map(b => ({{ ...b, barcode: '6224003030303', unit: 'علبة', isExpiringSoon: b.daysUntilExpiry <= 30, isExpired: false }}));
        }}
        if (action === 'sales:hold') {{
          const h = {{
            id: 'held_' + Date.now(),
            holdNumber: HELD_SALES.length + 1,
            customerName: payload?.customerName || 'عميل منتظر',
            itemsCount: (payload?.items || []).length,
            totalPiasters: payload?.totalPiasters || 0,
            cartJson: JSON.stringify(payload?.items || []),
            createdAt: new Date().toISOString()
          }};
          HELD_SALES.unshift(h);
          return h;
        }}
        if (action === 'sales:getHeld' || action === 'heldSales:getAll') return HELD_SALES;
        if (action === 'sales:recallHeld') {{
          const found = HELD_SALES.find(x => x.id === payload?.id) || HELD_SALES[0];
          HELD_SALES = HELD_SALES.filter(x => x.id !== found?.id);
          return found;
        }}
        if (action === 'sales:create') {{
          return {{
            id: 'sale_' + Date.now(),
            invoiceNumber: Math.floor(1045 + Math.random() * 50),
            subtotalPiasters: payload?.subtotalPiasters || payload?.totalPiasters || 10000,
            discountPiasters: payload?.discountPiasters || 0,
            totalPiasters: payload?.totalPiasters || 10000,
            paidPiasters: payload?.paidPiasters || payload?.totalPiasters || 10000,
            changeDuePiasters: payload?.changeDuePiasters || 0,
            paymentMethod: payload?.paymentMethod || 'cash',
            payments: payload?.payments || [{{ method: 'cash', amountPiasters: payload?.totalPiasters || 10000 }}],
            items: payload?.items || [],
            cashierName: 'أحمد كاشير',
            status: 'completed',
            createdAt: new Date().toISOString()
          }};
        }}
        if (action === 'delivery:getZones') return [
          {{ id: 'z1', name: 'وسط البلد والزمالك', feePiasters: 2500, estimatedMinutes: 25, isActive: true }},
          {{ id: 'z2', name: 'المعادي والتجمع', feePiasters: 3500, estimatedMinutes: 35, isActive: true }}
        ];
        if (action === 'delivery:getRiders') return [
          {{ id: 'r1', name: 'كابتن كريم محمود', phone: '01012345678', vehicleInfo: 'موتوسيكل', commissionPercent: 0, fixedFeePerOrderPiasters: 2000, isActive: true, activeOrdersCount: 2, unsettledCashPiasters: 85000 }},
          {{ id: 'r2', name: 'كابتن يوسف عادل', phone: '01198765432', vehicleInfo: 'موتوسيكل', commissionPercent: 0, fixedFeePerOrderPiasters: 2000, isActive: true, activeOrdersCount: 1, unsettledCashPiasters: 42000 }}
        ];
        return undefined;
      }};
    }})();
    """
    return script


def route_ipc_module(route):
    """Intercepts /src/bridge/ipc.ts in Vite dev mode to inject the override hook."""
    resp = route.fetch()
    body = resp.text()
    target = "const mockRes = await mockHandler(action, payload);"
    hook = (
        "const __ovRes = typeof window !== 'undefined' && window.__RAFIQ_SECTOR_OVERRIDE__ "
        "? await window.__RAFIQ_SECTOR_OVERRIDE__(action, payload) : undefined;\n"
        "  const mockRes = __ovRes !== undefined ? __ovRes : await mockHandler(action, payload);"
    )
    if target in body:
        body = body.replace(target, hook, 1)
    route.fulfill(
        status=resp.status,
        headers=resp.headers,
        body=body
    )


def finalize_silent_mp4(webm_path: str, out_name: str, trim_start_sec: float = 1.8):
    out_path = os.path.join(OUT_DIR, out_name)
    cmd = [
        FFMPEG_EXE, "-y",
        "-ss", str(trim_start_sec),
        "-i", webm_path,
        "-an",  # Strictly SILENT (no audio stream to collide with Remotion!)
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "17",
        "-pix_fmt", "yuv420p",
        "-r", "30",
        out_path
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    size_kb = os.path.getsize(out_path) / 1024
    print(f"     ✅ Captured Silent MP4: {out_name} ({size_kb:.1f} KB)", flush=True)


def is_vis(locator, timeout=2000):
    try:
        return locator.is_visible(timeout=timeout)
    except Exception:
        return False


def move_and_click(page, locator, delay_before=360, delay_after=480):
    try:
        if locator.is_disabled(timeout=1000):
            return False
        locator.scroll_into_view_if_needed(timeout=2000)
        box = locator.bounding_box(timeout=3000)
        if box:
            x = box['x'] + box['width'] / 2
            y = box['y'] + box['height'] / 2
            box_json = json.dumps({"x": box['x'], "y": box['y'], "width": box['width'], "height": box['height']})
            page.evaluate(f"window.__MOVE_CURSOR({x}, {y}, {box_json});")
            page.wait_for_timeout(delay_before)
            page.evaluate("window.__CLICK_ANIM();")
        locator.click(timeout=3000)
        page.wait_for_timeout(delay_after)
        return True
    except Exception as e:
        print(f"     ⚠️ Click skipped: {e}", flush=True)
        return False


def open_pos_session(p, sector: str, collapse_sidebar: bool = True, expand_catalog: bool = True, width: int = 1024, height: int = 768):
    browser = p.chromium.launch(headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])
    context = browser.new_context(
        viewport={"width": width, "height": height},
        record_video_dir=TEMP_DIR,
        record_video_size={"width": width, "height": height}
    )
    page = context.new_page()
    page.route("**/src/bridge/ipc.ts*", route_ipc_module)
    page.add_init_script(build_sector_init_script(sector))
    page.goto(APP_URL, wait_until="domcontentloaded")
    page.locator("input[placeholder*='امسح الباركود'], button:has-text('كاش'), nav").first.wait_for(state="visible", timeout=15000)
    page.wait_for_timeout(1400)
    page.keyboard.press("Escape")
    page.wait_for_timeout(200)
    if collapse_sidebar:
        collapse_btn = page.locator("button[title='تصغير القائمة الجانبية']").first
        if is_vis(collapse_btn, 1000):
            collapse_btn.click()
            page.wait_for_timeout(250)
    if expand_catalog:
        expand_cat = page.locator("button:has-text('توسيع أصناف المحل')").first
        if is_vis(expand_cat, 1000):
            expand_cat.click()
            page.wait_for_timeout(300)
    page.evaluate(CURSOR_JS)
    return browser, context, page


def record_supermarket_clips(p):
    print("🛒 [1/5] Recording Full-Workflow Supermarket Clips...", flush=True)
    # Clip 1: Barcode rapid scan + Weight scale + Cash checkout + Live Thermal Receipt
    browser, ctx, page = open_pos_session(p, "supermarket", collapse_sidebar=True)
    inp = page.locator('input[placeholder*="امسح الباركود"]').first
    for idx_bc, code in enumerate(["6223001234567", "6224005544332", "6221009876543"]):
        move_and_click(page, inp, 260 if idx_bc == 0 else 120, 120)
        inp.type(code, delay=22)
        page.keyboard.press("Enter")
        page.wait_for_timeout(420)
    # Click weighted product (جبنة رومي قديمة كجم) -> WeightInputModal opens
    cheese_card = page.locator("text=جبنة رومي قديمة").first
    if is_vis(cheese_card):
        move_and_click(page, cheese_card, 320, 620)
        preset_750 = page.locator("button:has-text('750 جم')").first
        if is_vis(preset_750, 1500):
            move_and_click(page, preset_750, 300, 700)
        else:
            w_inp = page.locator("input[placeholder='0.350'], input[placeholder='350']").first
            if is_vis(w_inp, 1000):
                w_inp.fill("0.750")
                page.wait_for_timeout(500)
        qty_confirm = page.locator("button:has-text('تأكيد الوزن'), button:has-text('إضافة للفاتورة')").first
        if is_vis(qty_confirm, 1200):
            move_and_click(page, qty_confirm, 300, 1500)
    # Open Cash payment modal -> enter 500 -> show Change -> Confirm Sale -> show ReceiptModal
    page.wait_for_timeout(350)
    cash_btn = page.locator("button:not([data-rafiq-tooltip]):has-text('كاش'):visible").first
    if is_vis(cash_btn, 1500):
        move_and_click(page, cash_btn, 320, 820)
        paid_inp = page.locator('input[aria-label="المبلغ المستلم"], input[placeholder="اكتب المبلغ المستلم"]').first
        if is_vis(paid_inp, 2500):
            move_and_click(page, paid_inp, 260, 200)
            paid_inp.fill("")
            paid_inp.type("500", delay=65)
            page.wait_for_timeout(1200)
        confirm_pay = page.locator("button:has-text('إتمام البيع')").first
        if is_vis(confirm_pay, 1500):
            move_and_click(page, confirm_pay, 320, 2800)
        else:
            page.wait_for_timeout(1800)
    vid_path = page.video.path()
    ctx.close()
    browser.close()
    finalize_silent_mp4(vid_path, "sm_barcode_scale.mp4")

    # Clip 2: Hold Sale (F6) -> Serve Customer #2 -> Open Held List -> Recall & Restore Full Cart
    browser, ctx, page = open_pos_session(p, "supermarket", collapse_sidebar=True)
    inp = page.locator('input[placeholder*="امسح الباركود"]').first
    for idx_h, code in enumerate(["6223001234567", "6223009988771"]):
        move_and_click(page, inp, 260 if idx_h == 0 else 120, 100)
        inp.type(code, delay=22)
        page.keyboard.press("Enter")
        page.wait_for_timeout(420)
    hold_btn = page.locator("button:has-text('تعليق')").first
    if is_vis(hold_btn):
        move_and_click(page, hold_btn, 340, 850)
    # Serve next customer cleanly
    move_and_click(page, inp, 260, 120)
    inp.type("6221001122334", delay=22)
    page.keyboard.press("Enter")
    page.wait_for_timeout(850)
    # Open held sales modal -> proceed -> actually click "كمّل الفاتورة" to restore!
    held_list_btn = page.locator("button:has-text('معلقة')").first
    if is_vis(held_list_btn):
        move_and_click(page, held_list_btn, 320, 750)
        proceed_held = page.locator("button:has-text('متابعة لاختيار فاتورة معلقة')").first
        if is_vis(proceed_held, 1200):
            move_and_click(page, proceed_held, 280, 1100)
        recall_btn = page.locator("button:has-text('كمّل الفاتورة')").first
        if is_vis(recall_btn, 2000):
            move_and_click(page, recall_btn, 340, 2400)
        else:
            page.wait_for_timeout(1800)
    vid_path = page.video.path()
    ctx.close()
    browser.close()
    finalize_silent_mp4(vid_path, "sm_hold_recall.mp4")


def record_restaurant_clips(p):
    print("🍽️ [2/5] Recording Full-Workflow Restaurant & Cafe Clips...", flush=True)
    # Clip 1: Floor Plan -> Select Zone/Table -> Load Order -> Add Extra Item to Table
    browser, ctx, page = open_pos_session(p, "restaurant", collapse_sidebar=True)
    tables_btn = page.locator("button:has-text('خريطة الصالة'), button:has-text('اختر طاولة')").first
    if is_vis(tables_btn):
        move_and_click(page, tables_btn, 280, 1600)
        tbl1 = page.locator("text=طاولة 1").first
        if is_vis(tbl1):
            move_and_click(page, tbl1, 280, 1400)
        load_btn = page.locator("button:has-text('استدعاء الطلب')").first
        if is_vis(load_btn):
            move_and_click(page, load_btn, 280, 1500)
            mango = page.locator("text=عصير مانجو فريش").first
            if is_vis(mango, 1500):
                move_and_click(page, mango, 260, 800)
                add_mod_btn = page.locator("button:has-text('تأكيد وإضافة للسلة')").first
                if is_vis(add_mod_btn, 1000):
                    move_and_click(page, add_mod_btn, 220, 900)
            cash_btn = page.locator("button:not([data-rafiq-tooltip]):has-text('كاش'):visible").first
            if is_vis(cash_btn, 1200):
                move_and_click(page, cash_btn, 260, 1800)
    vid_path = page.video.path()
    ctx.close()
    browser.close()
    finalize_silent_mp4(vid_path, "rs_floor_tables.mp4", 2.0)

    # Clip 2: Modifiers (Extras + Kitchen Note) -> Full Delivery Setup (Phone, Address, Zone, Rider)
    browser, ctx, page = open_pos_session(p, "restaurant", collapse_sidebar=True)
    burger_card = page.locator("text=برجر لحم كلاسيك").first
    if is_vis(burger_card):
        move_and_click(page, burger_card, 240, 650)
    else:
        inp = page.locator('input[placeholder*="امسح الباركود"]').first
        inp.click()
        inp.type("RS-101", delay=20)
        page.keyboard.press("Enter")
        page.wait_for_timeout(600)
    opt1 = page.locator("text=إضافة جبنة شيدر").first
    if not is_vis(opt1, 900):
        mod_btn = page.locator("button:has-text('إضافات')").first
        if is_vis(mod_btn, 1000):
            move_and_click(page, mod_btn, 240, 650)
    if is_vis(opt1, 1500):
        move_and_click(page, opt1, 200, 320)
    opt2 = page.locator("text=بدون بصل").first
    if is_vis(opt2, 1000):
        move_and_click(page, opt2, 200, 320)
    notes_inp = page.locator('input[placeholder*="بدون ثلج"]').first
    if is_vis(notes_inp, 800):
        notes_inp.fill("صوص رانش خارجي")
        page.wait_for_timeout(350)
    confirm_mod = page.locator("button:has-text('تأكيد وإضافة للسلة')").first
    if is_vis(confirm_mod, 1200):
        move_and_click(page, confirm_mod, 240, 1400)
    deliv_btn = page.locator("button:has-text('دليفري')").first
    if is_vis(deliv_btn):
        move_and_click(page, deliv_btn, 240, 900)
        if not is_vis(page.locator("text=مركز إدارة الدليفري").first, 800):
            deliv_modal_btn = page.locator("button:has-text('تحديد عنوان ومنطقة التوصيل')").first
            if is_vis(deliv_modal_btn, 1000):
                move_and_click(page, deliv_modal_btn, 240, 1000)
        # Fill phone, address, zone, rider and submit delivery form!
        phone_inp = page.locator('input[placeholder="010xxxxxxxx"]').first
        if is_vis(phone_inp, 1500):
            move_and_click(page, phone_inp, 150, 150)
            phone_inp.type("01012345678", delay=25)
        name_inp = page.locator('input[placeholder="اسم مستلم الطلب"]').first
        if is_vis(name_inp, 1000):
            name_inp.fill("أحمد محمود")
        addr_inp = page.locator('input[placeholder*="الشارع، رقم العقار"]').first
        if is_vis(addr_inp, 1000):
            move_and_click(page, addr_inp, 150, 150)
            addr_inp.type("14 شارع التحرير، الدقي", delay=20)
        zone_trigger = page.locator("text=-- اختر منطقة التوصيل --").first
        if is_vis(zone_trigger, 1000):
            move_and_click(page, zone_trigger, 180, 350)
            z_opt = page.locator("text=وسط البلد والزمالك").first
            if is_vis(z_opt, 1000):
                move_and_click(page, z_opt, 180, 400)
        rider_trigger = page.locator("text=-- تحديد الطيار لاحقاً").first
        if is_vis(rider_trigger, 1000):
            move_and_click(page, rider_trigger, 180, 350)
            r_opt = page.locator("text=كابتن كريم محمود").first
            if is_vis(r_opt, 1000):
                move_and_click(page, r_opt, 180, 450)
        submit_deliv = page.locator("button:has-text('اعتماد بيانات التوصيل')").first
        if is_vis(submit_deliv, 1200):
            move_and_click(page, submit_deliv, 240, 1800)
        else:
            page.wait_for_timeout(1600)
    vid_path = page.video.path()
    ctx.close()
    browser.close()
    finalize_silent_mp4(vid_path, "rs_modifiers_delivery.mp4", 2.0)


def record_pharmacy_clips(p):
    print("💊 [3/5] Recording Full-Workflow Pharmacy Clips...", flush=True)
    # Clip 1: Drug Alternatives Drawer (F8) -> Compare -> Replace -> Updated Cart & Checkout
    browser, ctx, page = open_pos_session(p, "pharmacy", collapse_sidebar=True)
    aug = page.locator("text=أوجمنتين 1 جم").first
    if is_vis(aug):
        move_and_click(page, aug, 240, 650)
    else:
        inp = page.locator('input[placeholder*="امسح الباركود"]').first
        inp.click()
        inp.type("6224001010101", delay=20)
        page.keyboard.press("Enter")
        page.wait_for_timeout(600)
    alt_btn = page.locator("button:has-text('بدائل')").first
    if is_vis(alt_btn):
        move_and_click(page, alt_btn, 280, 2000)
        sub_btn = page.locator("button:has-text('استبدال في السلة'):visible").first
        if is_vis(sub_btn, 2000):
            move_and_click(page, sub_btn, 280, 1800)
            cash_btn = page.locator("button:not([data-rafiq-tooltip]):has-text('كاش'):visible").first
            if is_vis(cash_btn, 1200):
                move_and_click(page, cash_btn, 260, 1600)
    vid_path = page.video.path()
    ctx.close()
    browser.close()
    finalize_silent_mp4(vid_path, "ph_alternatives.mp4", 2.0)

    # Clip 2: Drug-Drug Interaction Alert -> Click "فحص التعارضات" -> Full Clinical Modal -> Safe Alternative
    browser, ctx, page = open_pos_session(p, "pharmacy", collapse_sidebar=True)
    warfarin = page.locator("text=ماريفان 5 مجم").first
    if is_vis(warfarin):
        move_and_click(page, warfarin, 220, 450)
    else:
        inp = page.locator('input[placeholder*="امسح الباركود"]').first
        inp.click()
        inp.type("6224003030303", delay=20)
        page.keyboard.press("Enter")
        page.wait_for_timeout(500)
    aspirin = page.locator("text=أسبرين بروتيكت").first
    if is_vis(aspirin):
        move_and_click(page, aspirin, 240, 900)
    else:
        inp = page.locator('input[placeholder*="امسح الباركود"]').first
        inp.click()
        inp.type("6224004040404", delay=20)
        page.keyboard.press("Enter")
        page.wait_for_timeout(900)
    # Open DrugInteractionAlertModal only if not already auto-opened
    if not is_vis(page.locator('#ddi-modal-title').first, 1200):
        inspect_ddi = page.locator("text=فحص التعارضات").first
        if is_vis(inspect_ddi, 1500):
            move_and_click(page, inspect_ddi, 280, 1600)
    else:
        page.wait_for_timeout(1400)
    page.evaluate("""() => {
      const scroller = document.querySelector('.fixed .overflow-y-auto');
      if (scroller) scroller.scrollTo({ top: 240, behavior: 'smooth' });
    }""")
    page.wait_for_timeout(2000)
    # Hover / click "عرض البدائل (F8)" button on the safe alternative card
    safe_alt_btn = page.locator("button:has-text('عرض البدائل')").first
    if is_vis(safe_alt_btn, 1500):
        move_and_click(page, safe_alt_btn, 280, 1800)
    vid_path = page.video.path()
    ctx.close()
    browser.close()
    finalize_silent_mp4(vid_path, "ph_interactions.mp4", 2.0)

    # Clip 3: Products -> Expiry & Batches Tab -> Filter Expiring vs Expired -> Highlight Batch Details
    browser, ctx, page = open_pos_session(p, "pharmacy", collapse_sidebar=False, expand_catalog=False, width=1280, height=960)
    products_nav = page.locator("button:has-text('الأصناف والمخزن')").first
    if is_vis(products_nav, 3000):
        move_and_click(page, products_nav, 240, 600)
        batches_tab = page.locator("button:has-text('تواريخ الصلاحية والدفعات')").first
        if is_vis(batches_tab, 4000):
            move_and_click(page, batches_tab, 280, 1200)
            collapse_btn = page.locator("button[title='تصغير القائمة الجانبية']").first
            if is_vis(collapse_btn, 1500):
                collapse_btn.click()
            is_vis(page.locator("text=BN-2026-A91").first, 4000)
            page.wait_for_timeout(1600)
            expiring_tab = page.locator("button:has-text('قريبة الانتهاء')").first
            if is_vis(expiring_tab, 1200):
                move_and_click(page, expiring_tab, 240, 1600)
            expired_tab = page.locator("button:has-text('منتهية الصلاحية')").first
            if is_vis(expired_tab, 1200):
                move_and_click(page, expired_tab, 240, 1800)
            page.wait_for_timeout(1200)
    vid_path = page.video.path()
    ctx.close()
    browser.close()
    finalize_silent_mp4(vid_path, "ph_batches_expiry.mp4", 3.2)


def record_clothing_clips(p):
    print("👗 [4/5] Recording Full-Workflow Clothing & Apparel Clips...", flush=True)
    # Clip 1: Size & Color Matrix -> Fill Name & Price -> Generate Barcodes -> Save Matrix to Inventory!
    browser, ctx, page = open_pos_session(p, "clothing", collapse_sidebar=False, expand_catalog=False, width=1280, height=960)
    products_nav = page.locator("button:has-text('الأصناف والمخزن')").first
    if is_vis(products_nav, 3000):
        move_and_click(page, products_nav, 220, 400)
        list_btn = page.locator("button:has-text('كتالوج الأصناف والأسعار')").first
        if is_vis(list_btn, 2500):
            move_and_click(page, list_btn, 200, 900)
        matrix_btn = page.locator("button:has-text('مقاسات وألوان')").first
        if is_vis(matrix_btn, 10000):
            collapse_btn = page.locator("button[title='تصغير القائمة الجانبية']").first
            if is_vis(collapse_btn, 1000):
                collapse_btn.click()
                page.wait_for_timeout(300)
            move_and_click(page, matrix_btn, 260, 700)
            name_inp = page.locator('input[placeholder*="قميص رجالي"]').first
            if is_vis(name_inp, 2500):
                move_and_click(page, name_inp, 160, 150)
                name_inp.type("قميص كاجوال أكسفورد", delay=22)
                page.wait_for_timeout(200)
            price_inp = page.locator('.fixed input[placeholder="0.00"]').first
            if is_vis(price_inp, 1500):
                move_and_click(page, price_inp, 160, 150)
                price_inp.fill("")
                price_inp.type("450", delay=30)
                page.wait_for_timeout(200)
            apply_prices = page.locator("button:has-text('تطبيق الأسعار الافتراضية على كل التركيبات')").first
            if is_vis(apply_prices, 1500):
                move_and_click(page, apply_prices, 200, 350)
            gen_bc = page.locator("button:has-text('توليد باركود فريد للكل')").first
            if is_vis(gen_bc, 1500):
                move_and_click(page, gen_bc, 200, 450)
            page.evaluate("""() => {
              const scroller = document.querySelector('.fixed .overflow-y-auto');
              if (scroller) scroller.scrollTo({ top: 380, behavior: 'smooth' });
            }""")
            page.wait_for_timeout(1800)
            save_matrix = page.locator("button:has-text('حفظ مصفوفة التركيبات في المخزن')").first
            if is_vis(save_matrix, 1500):
                move_and_click(page, save_matrix, 260, 1800)
            else:
                page.wait_for_timeout(1500)
    vid_path = page.video.path()
    ctx.close()
    browser.close()
    finalize_silent_mp4(vid_path, "cl_size_color_matrix.mp4", 3.6)

    # Clip 2: Barcode Label Printer Preview -> Add Items -> Switch Paper Size -> Live Preview
    browser, ctx, page = open_pos_session(p, "clothing", collapse_sidebar=False, expand_catalog=False, width=1280, height=960)
    products_nav = page.locator("button:has-text('الأصناف والمخزن')").first
    if is_vis(products_nav, 3000):
        move_and_click(page, products_nav, 220, 400)
        list_btn = page.locator("button:has-text('كتالوج الأصناف والأسعار')").first
        if is_vis(list_btn, 2500):
            move_and_click(page, list_btn, 200, 900)
        tools_btn = page.locator("button:has-text('أدوات وبضاعة المحل')").first
        if is_vis(tools_btn, 10000):
            collapse_btn = page.locator("button[title='تصغير القائمة الجانبية']").first
            if is_vis(collapse_btn, 1000):
                collapse_btn.click()
                page.wait_for_timeout(300)
            move_and_click(page, tools_btn, 240, 500)
            label_btn = page.locator("div[role='menu'] button:has-text('طباعة استيكرات')").first
            if is_vis(label_btn, 2500):
                move_and_click(page, label_btn, 260, 850)
                search_lbl = page.locator('input[placeholder*="ابحث بالاسم أو امسح الباركود"]').first
                if is_vis(search_lbl, 3500):
                    move_and_click(page, search_lbl, 180, 150)
                    search_lbl.type("قميص", delay=25)
                    page.wait_for_timeout(500)
                    page.keyboard.press("Enter")
                    page.wait_for_timeout(500)
                    search_lbl.fill("")
                    search_lbl.type("بنطلون", delay=25)
                    page.wait_for_timeout(500)
                    page.keyboard.press("Enter")
                    page.wait_for_timeout(1600)
                    size_sel = page.locator("button:has-text('38×25')").first
                    if is_vis(size_sel, 1500):
                        move_and_click(page, size_sel, 220, 400)
                        opt_50 = page.locator("button:has-text('50×30')").last
                        if is_vis(opt_50, 1500):
                            move_and_click(page, opt_50, 220, 1800)
                    page.wait_for_timeout(1400)
    vid_path = page.video.path()
    ctx.close()
    browser.close()
    finalize_silent_mp4(vid_path, "cl_barcode_labels.mp4", 3.6)


def record_management_clips(p):
    print("📊 [5/5] Recording Full-Workflow Management & Z-Report Clips...", flush=True)
    # First stay on Today Dashboard for 4.5s (for Scene 1 / mg1-s1), then open Z-Report and lock shift (for Scene 2 / mg1-s2)!
    browser, ctx, page = open_pos_session(p, "management", collapse_sidebar=False, expand_catalog=False)
    dash_nav = page.locator("button:has-text('المتابعة والتقارير')").first
    if is_vis(dash_nav, 3000):
        move_and_click(page, dash_nav, 240, 500)
        today_btn = page.locator("button:has-text('لوحة اليوم والوردية')").first
        if is_vis(today_btn, 3000):
            move_and_click(page, today_btn, 240, 1200)
        collapse_btn = page.locator("button[title='تصغير القائمة الجانبية']").first
        if is_vis(collapse_btn, 1500):
            collapse_btn.click()
            page.wait_for_timeout(2000)
        # Scroll dashboard smoothly so viewer clearly sees KPIs, profits, and payment channels
        page.evaluate("window.scrollTo({ top: 240, behavior: 'smooth' })")
        page.wait_for_timeout(2000)
        page.evaluate("window.scrollTo({ top: 0, behavior: 'smooth' })")
        page.wait_for_timeout(900)
    closing_btn = page.locator("button:has-text('تقفيل اليومية'), button:has-text('إقفال اليومية')").first
    if is_vis(closing_btn, 3000):
        move_and_click(page, closing_btn, 300, 1600)
        page.evaluate("""() => {
          const scroller = document.querySelector('.fixed .overflow-y-auto');
          if (scroller) scroller.scrollTo({ top: 260, behavior: 'smooth' });
        }""")
        page.wait_for_timeout(1200)
        lock_btn = page.locator("button:has-text('اعتماد وتقفيل اليومية')").first
        if is_vis(lock_btn, 1500):
            move_and_click(page, lock_btn, 300, 2600)
        else:
            page.wait_for_timeout(1500)
    vid_path = page.video.path()
    ctx.close()
    browser.close()
    finalize_silent_mp4(vid_path, "mg_zreport_dashboard.mp4", 2.2)


if __name__ == "__main__":
    only = sys.argv[1:] if len(sys.argv) > 1 else []
    with sync_playwright() as p:
        if not only or "sm" in only:
            record_supermarket_clips(p)
        if not only or "rs" in only:
            record_restaurant_clips(p)
        if not only or "ph" in only:
            record_pharmacy_clips(p)
        if not only or "cl" in only:
            record_clothing_clips(p)
        if not only or "mg" in only:
            record_management_clips(p)
    print("\n✨ Real-App Silent Sector Walkthroughs Captured Successfully!", flush=True)
