import React, { useMemo, useRef, useState } from 'react';
import type { Store } from '../../types';
import {
  THEME_PRESETS_CONFIG,
  THEME_INDUSTRY_FILTERS,
  STORE_LAYOUT_TEMPLATES,
  STORE_CORNER_STYLES,
  resolveEffectiveTheme,
  resolveLayoutTemplate,
  resolveCornerStyle,
  type ThemeIndustryGroup,
  type StoreLayoutTemplate,
  type StoreCornerStyle,
  type StoreThemeCustom,
} from '../ThemeInjector';
import {
  Palette,
  Check,
  ExternalLink,
  Smartphone,
  Monitor,
  LayoutGrid,
  Sparkles,
  ShoppingBag,
  Plus,
  Package,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  Sliders,
  Flame,
  Truck,
  MessageSquare,
  Heart,
  Tag,
  Type,
  Megaphone,
  Award,
  Percent,
  Eye,
  Moon,
} from 'lucide-react';
import { ToggleSwitch } from './ToggleSwitch';

interface Props {
  store: Store;
  storeName: string;
  selectedPreset: string;
  themeCustom: StoreThemeCustom | null;
  onSelectPreset: (presetKey: string) => void;
  onChangeThemeCustom: (nextCustom: StoreThemeCustom) => void;
  onBackToStore: () => void;
  isSaving?: boolean;
  saveStatusText?: string | null;
}

export const ThemeStudioPanel: React.FC<Props> = ({
  store,
  storeName,
  selectedPreset,
  themeCustom,
  onSelectPreset,
  onChangeThemeCustom,
  onBackToStore,
  isSaving = false,
  saveStatusText = null,
}) => {
  const [industryFilter, setIndustryFilter] = useState<'all' | ThemeIndustryGroup>('all');
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');
  const [textTab, setTextTab] = useState<'hero' | 'trust' | 'stories' | 'cart' | 'announcement'>('hero');
  const [heroSlideSubTab, setHeroSlideSubTab] = useState<1 | 2 | 3>(1);
  const livePreviewRef = useRef<HTMLDivElement>(null);

  const scrollToLivePreview = () => {
    livePreviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeTheme = useMemo(
    () => resolveEffectiveTheme(selectedPreset, themeCustom),
    [selectedPreset, themeCustom]
  );
  const activeLayout = useMemo(() => resolveLayoutTemplate(themeCustom), [themeCustom]);
  const activeCorner = useMemo(() => resolveCornerStyle(themeCustom), [themeCustom]);

  const recommendedLayoutOption = useMemo(
    () => STORE_LAYOUT_TEMPLATES.find(t => t.id === activeTheme.recommendedTemplate) || null,
    [activeTheme.recommendedTemplate]
  );

  const filteredPresets = useMemo(() => {
    const all = Object.values(THEME_PRESETS_CONFIG);
    if (industryFilter === 'all') return all;
    if (industryFilter === 'dark') return all.filter(p => Boolean(p.isDark));
    return all.filter(p => p.industry === industryFilter);
  }, [industryFilter]);

  const handleLayoutChange = (layoutTemplate: StoreLayoutTemplate) => {
    onChangeThemeCustom({
      ...(themeCustom || {}),
      layoutTemplate,
      cornerStyle: activeCorner.id,
    });
  };

  const handleCornerChange = (cornerStyle: StoreCornerStyle) => {
    onChangeThemeCustom({
      ...(themeCustom || {}),
      layoutTemplate: activeLayout,
      cornerStyle,
    });
  };

  const handleToggleFeature = (key: keyof StoreThemeCustom, value: any) => {
    onChangeThemeCustom({
      ...(themeCustom || {}),
      layoutTemplate: activeLayout,
      cornerStyle: activeCorner.id,
      [key]: value,
    });
  };

  const handleResetToOfficial = () => {
    onSelectPreset('rafiq-official');
    onChangeThemeCustom({
      layoutTemplate: 'classic',
      cornerStyle: 'rounded',
      customPrimaryHex: null,
    });
  };

  const previewUrl = typeof window !== 'undefined' && window.location.host
    ? `${window.location.host}/${store.slug || 'rafiq'}`
    : `store.rafiqpos.workers.dev/${store.slug || 'rafiq'}`;
  const cardRadiusStyle = { borderRadius: activeCorner.cardRadius };
  const btnRadiusStyle = { borderRadius: activeCorner.btnRadius };

  const enabledHeroCount =
    (themeCustom?.showHeroSlide1 !== false ? 1 : 0) +
    (themeCustom?.showHeroSlide2 !== false ? 1 : 0) +
    (themeCustom?.showHeroSlide3 !== false ? 1 : 0);

  const enabledTrustCount =
    (themeCustom?.showTrustBadge1 !== false ? 1 : 0) +
    (themeCustom?.showTrustBadge2 !== false ? 1 : 0) +
    (themeCustom?.showTrustBadge3 !== false ? 1 : 0) +
    (themeCustom?.showTrustBadge4 !== false ? 1 : 0);

  const enabledStoriesCount =
    (themeCustom?.showStoryDeals !== false ? 1 : 0) +
    (themeCustom?.showStoryBestSellers !== false ? 1 : 0) +
    (themeCustom?.showStoryNewArrivals !== false ? 1 : 0) +
    (themeCustom?.showStoryFreeDelivery !== false ? 1 : 0) +
    (themeCustom?.showStoryCombos !== false ? 1 : 0) +
    (themeCustom?.showStoryAll !== false ? 1 : 0);

  const previewGridCols =
    previewDevice === 'mobile'
      ? activeLayout === 'boutique' || activeLayout === 'food'
        ? 'grid-cols-1'
        : 'grid-cols-2'
      : activeLayout === 'compact' || activeLayout === 'pharmacy'
      ? 'grid-cols-3'
      : activeLayout === 'food' || activeLayout === 'boutique'
      ? 'grid-cols-2'
      : 'grid-cols-2';

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Top Executive Studio Header */}
      <div className="bg-store-card rounded-3xl border border-store-line p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm flex-shrink-0 border border-white/20"
            style={{ background: activeTheme.gradient }}
          >
            <Palette className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="title-3 sm:title-2 font-semibold text-store-text">
                استوديو القوالب والسمات البصرية
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-store-primary-light text-store-primary border border-store-primary/15">
                <ShieldCheck className="w-3 h-3" />
                تباين لوني معتمد WCAG AA
              </span>
            </div>
            <p className="text-xs text-store-muted mt-0.5">
              اختر قالب العرض وشكل الحواف وهوية الألوان المناسبة لنشاط محلك — التحديث فوري ومتجاوب مع الموبايل والكمبيوتر.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          {isSaving ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-store-muted bg-store-card-subtle px-3 py-2 rounded-xl border border-store-line">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-store-primary" />
              <span>جاري الحفظ...</span>
            </span>
          ) : saveStatusText ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{saveStatusText}</span>
            </span>
          ) : null}

          <button
            type="button"
            onClick={scrollToLivePreview}
            className="lg:hidden min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-store-primary-light hover:bg-store-primary/15 text-store-primary border border-store-primary/20 transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>المعاينة الحية</span>
          </button>

          <button
            type="button"
            onClick={handleResetToOfficial}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-store-card-subtle hover:bg-store-primary-light text-store-text border border-store-line transition-colors cursor-pointer"
            title="استعادة هوية رفيق الرسمية"
          >
            <RotateCcw className="w-3.5 h-3.5 text-store-primary" />
            <span>هوية رفيق</span>
          </button>

          <button
            type="button"
            onClick={onBackToStore}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-store-primary hover:bg-store-primary-hover !text-white transition-colors duration-200 ease-rafiq cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 !text-white" />
            <span className="!text-white">معاينة المتجر الحي</span>
          </button>
        </div>
      </div>

      {/* Main Split Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* RIGHT COLUMN (RTL): Templates + Corner Style + Curated Themes Gallery */}
        <div className="min-w-0 lg:col-span-7 space-y-5">
          {/* 1. Storefront Layout Templates */}
          <div className="bg-store-card rounded-3xl border border-store-line p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-store-line">
              <div>
                <h4 className="title-4 font-semibold text-store-text flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-store-primary" strokeWidth={1.75} />
                  <span>قوالب تخطيط المتجر (5 قوالب جاهزة)</span>
                </h4>
                <p className="text-xs text-store-muted mt-0.5">
                  تحكّم في طريقة عرض شبكة المنتجات وكثافتها بما يناسب طبيعة أصنافك
                </p>
              </div>
            </div>

            <div className="flex sm:grid sm:grid-cols-2 gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 sm:pb-0">
              {STORE_LAYOUT_TEMPLATES.map(tpl => {
                const isSelected = activeLayout === tpl.id;
                const isFlagship = tpl.id === 'classic';
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleLayoutChange(tpl.id)}
                    className={`flex-shrink-0 w-[76vw] sm:w-auto snap-start group text-right p-3.5 rounded-2xl border transition-all btn-spring cursor-pointer flex flex-col sm:flex-row sm:items-center gap-3.5 relative ${
                      isFlagship ? 'sm:col-span-2' : ''
                    } ${
                      isSelected
                        ? 'border-2 border-store-primary bg-store-primary-light/35 shadow-sm'
                        : 'border border-store-line bg-store-card hover:border-store-primary/50 hover:bg-store-card-subtle'
                    }`}
                  >
                    {/* Mini Wireframe Schematic */}
                    <div className={`w-full ${isFlagship ? 'sm:w-32' : 'sm:w-24'} h-16 rounded-xl bg-store-card-subtle border border-store-line/80 p-2 flex flex-col gap-1.5 overflow-hidden flex-shrink-0`}>
                      <div className="h-2 w-2/3 rounded-full bg-store-primary/25" />
                      {tpl.id === 'classic' && (
                        <div className="grid grid-cols-3 gap-1.5 flex-1">
                          <div className="rounded-md bg-store-primary/15 border border-store-primary/20" />
                          <div className="rounded-md bg-store-primary/15 border border-store-primary/20" />
                          <div className="rounded-md bg-store-primary/15 border border-store-primary/20" />
                        </div>
                      )}
                      {tpl.id === 'compact' && (
                        <div className="grid grid-cols-4 gap-1 flex-1">
                          <div className="rounded bg-store-primary/20" />
                          <div className="rounded bg-store-primary/20" />
                          <div className="rounded bg-store-primary/20" />
                          <div className="rounded bg-store-primary/20" />
                        </div>
                      )}
                      {tpl.id === 'boutique' && (
                        <div className="grid grid-cols-2 gap-2 flex-1">
                          <div className="rounded-lg bg-store-primary/18 border border-store-primary/25" />
                          <div className="rounded-lg bg-store-primary/18 border border-store-primary/25" />
                        </div>
                      )}
                      {tpl.id === 'food' && (
                        <div className="flex flex-col gap-1 flex-1 justify-center">
                          <div className="flex items-center gap-1.5 h-4 rounded bg-store-primary/15 border border-store-primary/20 px-1">
                            <div className="w-2.5 h-2.5 rounded bg-store-primary/30" />
                            <div className="h-1 flex-1 rounded bg-store-primary/25" />
                          </div>
                          <div className="flex items-center gap-1.5 h-4 rounded bg-store-primary/15 border border-store-primary/20 px-1">
                            <div className="w-2.5 h-2.5 rounded bg-store-primary/30" />
                            <div className="h-1 flex-1 rounded bg-store-primary/25" />
                          </div>
                        </div>
                      )}
                      {tpl.id === 'pharmacy' && (
                        <div className="grid grid-cols-3 gap-1 flex-1">
                          <div className="rounded bg-store-primary/15 border border-store-primary/20 flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-store-primary/40" />
                          </div>
                          <div className="rounded bg-store-primary/15 border border-store-primary/20 flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-store-primary/40" />
                          </div>
                          <div className="rounded bg-store-primary/15 border border-store-primary/20 flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-store-primary/40" />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-black text-store-text truncate">{tpl.name}</span>
                          {isFlagship && (
                            <span className="hidden sm:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-store-primary-light text-store-primary border border-store-primary/20 flex-shrink-0">
                              {tpl.badge}
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <span className="w-5 h-5 rounded-full bg-store-primary text-white flex items-center justify-center flex-shrink-0">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-store-muted leading-relaxed line-clamp-2">{tpl.description}</p>
                      <div className="text-[10px] font-bold text-store-primary truncate">
                        مثالي لـ: {tpl.bestFor}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Corner Radius Selector Strip */}
            <div className="pt-3 border-t border-store-line/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-black text-store-text">نمط حواف البطاقات والأزرار</div>
                <div className="text-[11px] text-store-muted">تخصيص فوري لطابع الزوايا في المتجر</div>
              </div>
              <div className="flex items-center gap-2">
                {STORE_CORNER_STYLES.map(cs => {
                  const selected = activeCorner.id === cs.id;
                  return (
                    <button
                      key={cs.id}
                      type="button"
                      onClick={() => handleCornerChange(cs.id)}
                      className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-bold border transition-all cursor-pointer ${
                        selected
                          ? 'bg-store-primary !text-white border-store-primary shadow-xs'
                          : 'bg-store-card-subtle text-store-text border-store-line hover:border-store-primary/50'
                      }`}
                      style={{ borderRadius: cs.btnRadius }}
                    >
                      <span
                        className={`w-3.5 h-3.5 border-2 ${selected ? 'border-white' : 'border-store-primary'}`}
                        style={{ borderRadius: cs.id === 'sharp' ? '2px' : cs.id === 'soft' ? '999px' : '5px' }}
                      />
                      <span>{cs.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 1.5. Compact Product Cards & Visitor UX Controls (Zero Duplication with Storefront Sections Below) */}
          <div className="bg-store-card rounded-3xl border border-store-line p-4 sm:p-5 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between pb-2.5 border-b border-store-line">
              <div>
                <h4 className="title-4 font-semibold text-store-text flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-store-primary" />
                  <span>خصائص بطاقات المنتجات وتجربة الزائر</span>
                </h4>
                <p className="text-xs text-store-muted mt-0.5">
                  خيارات تفاعلية سريعة للبطاقات والمظهر العام للزوار (بدون تكرار مع أقسام المحتوى بالأسفل)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* 1. Wishlist Favorites */}
              <div className="flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-store-card-subtle border border-store-line/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center flex-shrink-0">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-store-text leading-snug">أيقونة المفضلة</div>
                    <div className="text-[10px] text-store-muted leading-snug">حفظ الأصناف للعودة إليها لاحقاً</div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={themeCustom?.showWishlist !== false}
                  onChange={val => handleToggleFeature('showWishlist', val)}
                  size="sm"
                />
              </div>

              {/* 2. Savings Value Badge */}
              <div className="flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-store-card-subtle border border-store-line/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-store-secondary/10 text-store-secondary flex items-center justify-center flex-shrink-0">
                    <Tag className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-store-text leading-snug">شارة قيمة التوفير</div>
                    <div className="text-[10px] text-store-muted leading-snug">إبراز «وفر X ج.م» بدل النسبة فقط</div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={themeCustom?.showSavingsBadge !== false}
                  onChange={val => handleToggleFeature('showSavingsBadge', val)}
                  size="sm"
                />
              </div>

              {/* 3. Scarcity & Low-Stock Urgency Badge */}
              <div className="flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-store-card-subtle border border-store-line/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center flex-shrink-0">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-store-text leading-snug">شارة المخزون العاجل</div>
                    <div className="text-[10px] text-store-muted leading-snug">تنبيه «متبقي X» عند اقتراب النفاد</div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={themeCustom?.showLowStockBadge !== false}
                  onChange={val => handleToggleFeature('showLowStockBadge', val)}
                  size="sm"
                />
              </div>

              {/* 4. Visitor Dark Mode Toggle */}
              <div className="flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-store-card-subtle border border-store-line/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-slate-800/10 dark:bg-[#12302A] text-[#004D3F] dark:text-[#5FBFA2] flex items-center justify-center flex-shrink-0">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-store-text leading-snug">زر الوضع الليلي للزوار</div>
                    <div className="text-[10px] text-store-muted leading-snug">تمكين الزائر من التبديل للوضع الداكن</div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={themeCustom?.allowCustomerDarkMode !== false}
                  onChange={val => handleToggleFeature('allowCustomerDarkMode', val)}
                  size="sm"
                />
              </div>
            </div>
          </div>

          {/* 2. Unified Storefront Sections: Visibility + Copywriting (Single Source of Truth) */}
          <div className="bg-store-card rounded-3xl border border-store-line p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-store-line">
              <div>
                <h4 className="title-4 font-semibold text-store-text flex items-center gap-2">
                  <Type className="w-4 h-4 text-store-primary" />
                  <span>أقسام المتجر التفاعلية وتخصيص المحتوى</span>
                </h4>
                <p className="text-xs text-store-muted mt-0.5">
                  تحكّم موحّد في إظهار أو إخفاء كل قسم بالكامل أو عناصره الفرعية وتعديل نصوصه من مكان واحد
                </p>
              </div>
            </div>

            {/* Content Tabs with Real Master-State Indicators */}
            <div className="flex flex-wrap items-center gap-1.5 pb-1">
              {[
                {
                  id: 'hero',
                  isEnabled: themeCustom?.showPromoHero !== false,
                  label:
                    themeCustom?.showPromoHero !== false
                      ? `بنرات العروض (${enabledHeroCount}/3)`
                      : 'بنرات العروض (معطّل)',
                  icon: Flame,
                },
                {
                  id: 'trust',
                  isEnabled: themeCustom?.showTrustBadges !== false,
                  label:
                    themeCustom?.showTrustBadges !== false
                      ? `شارات الثقة (${enabledTrustCount}/4)`
                      : 'شارات الثقة (معطّل)',
                  icon: ShieldCheck,
                },
                {
                  id: 'stories',
                  isEnabled: themeCustom?.showStoriesBar !== false,
                  label:
                    themeCustom?.showStoriesBar !== false
                      ? `التصفية السريعة (${enabledStoriesCount}/6)`
                      : 'التصفية السريعة (معطّل)',
                  icon: Sparkles,
                },
                {
                  id: 'cart',
                  isEnabled:
                    themeCustom?.showFreeShippingBar !== false ||
                    themeCustom?.showCartCrossSell !== false ||
                    themeCustom?.showWhatsAppQuickOrder !== false,
                  label: 'السلة والتوصيل',
                  icon: ShoppingBag,
                },
                {
                  id: 'announcement',
                  isEnabled: themeCustom?.showAnnouncementBar !== false,
                  label:
                    themeCustom?.showAnnouncementBar !== false
                      ? 'شريط الإعلانات العلوي'
                      : 'شريط الإعلانات (معطّل)',
                  icon: Megaphone,
                },
              ].map(tab => {
                const active = textTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTextTab(tab.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex-shrink-0 transition-all cursor-pointer border flex items-center gap-1.5 ${
                      active
                        ? 'bg-store-primary !text-white border-store-primary shadow-xs'
                        : tab.isEnabled
                        ? 'bg-store-card-subtle text-store-muted hover:text-store-text border-store-line'
                        : 'bg-store-card-subtle/60 text-store-muted/70 border-dashed border-store-line'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        tab.isEnabled
                          ? active
                            ? 'bg-emerald-300'
                            : 'bg-emerald-500'
                          : 'bg-store-muted/40'
                      }`}
                    />
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Hero Carousel Texts & Per-Slide Toggles */}
            {textTab === 'hero' && (() => {
              const heroSlidesMeta = [
                {
                  num: 1 as const,
                  showKey: 'showHeroSlide1' as keyof StoreThemeCustom,
                  tagKey: 'heroSlide1Tag' as keyof StoreThemeCustom,
                  titleKey: 'heroSlide1Title' as keyof StoreThemeCustom,
                  highlightKey: 'heroSlide1Highlight' as keyof StoreThemeCustom,
                  subtitleKey: 'heroSlide1Subtitle' as keyof StoreThemeCustom,
                  ctaKey: 'heroSlide1Cta' as keyof StoreThemeCustom,
                  tagPlaceholder: 'عروض وتخفيضات خاصة',
                  titlePlaceholder: 'تسوق أفضل منتجات',
                  highlightPlaceholder: storeName || 'المتجر',
                  subtitlePlaceholder: 'خصومات حصرية على تشكيلة واسعة من الأصناف واحتياجات المنزل اليومية.',
                  ctaPlaceholder: 'استكشف التخفيضات',
                },
                {
                  num: 2 as const,
                  showKey: 'showHeroSlide2' as keyof StoreThemeCustom,
                  tagKey: 'heroSlide2Tag' as keyof StoreThemeCustom,
                  titleKey: 'heroSlide2Title' as keyof StoreThemeCustom,
                  highlightKey: 'heroSlide2Highlight' as keyof StoreThemeCustom,
                  subtitleKey: 'heroSlide2Subtitle' as keyof StoreThemeCustom,
                  ctaKey: 'heroSlide2Cta' as keyof StoreThemeCustom,
                  tagPlaceholder: 'توصيل فوري لباب البيت',
                  titlePlaceholder: 'طلبك يوصلك أينما كنت',
                  highlightPlaceholder: 'بسرعة وأمان تام',
                  subtitlePlaceholder: 'فريق دليفري محترف لتسليم طلبك طازجاً مع دعم الدفع عند الاستلام أو إلكترونياً بإنستاباي ومحافظ الكاش.',
                  ctaPlaceholder: 'ابدأ طلبك الآن',
                },
                {
                  num: 3 as const,
                  showKey: 'showHeroSlide3' as keyof StoreThemeCustom,
                  tagKey: 'heroSlide3Tag' as keyof StoreThemeCustom,
                  titleKey: 'heroSlide3Title' as keyof StoreThemeCustom,
                  highlightKey: 'heroSlide3Highlight' as keyof StoreThemeCustom,
                  subtitleKey: 'heroSlide3Subtitle' as keyof StoreThemeCustom,
                  ctaKey: 'heroSlide3Cta' as keyof StoreThemeCustom,
                  tagPlaceholder: 'ضمان الأسعار والجودة',
                  titlePlaceholder: 'أسعار الكاشير الرسمية',
                  highlightPlaceholder: 'بدون أي زيادات خفية',
                  subtitlePlaceholder: 'نظام رفيق يربط المتجر لحظياً بمخزن المحل لضمان توفر البضاعة ودقة الأسعار وجودة كل صنف.',
                  ctaPlaceholder: 'تصفح كافة الأصناف',
                },
              ];

              const activeSlideMeta = heroSlidesMeta.find(s => s.num === heroSlideSubTab) || heroSlidesMeta[0];
              const isSlideEnabled = themeCustom?.[activeSlideMeta.showKey] !== false;

              return (
                <div className="space-y-3.5 bg-store-card-subtle/70 p-3.5 rounded-2xl border border-store-line">
                  {/* Master Section Toggle for Hero Carousel */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-store-card border border-store-line">
                    <div>
                      <div className="text-xs font-bold text-store-text">تفعيل قسم بنرات العروض في واجهة المتجر</div>
                      <div className="text-[10px] text-store-muted">بنر عروض متجاوب يدعم السحب باللمس والتبديل التلقائي</div>
                    </div>
                    <ToggleSwitch
                      checked={themeCustom?.showPromoHero !== false}
                      onChange={v => handleToggleFeature('showPromoHero', v)}
                      size="sm"
                    />
                  </div>

                  {themeCustom?.showPromoHero !== false ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-store-line/60">
                        <span className="text-xs font-black text-store-text">اختيار شريحة البنر للتحكم في ظهورها ونصوصها:</span>
                        <div className="inline-flex bg-store-card rounded-xl p-1 border border-store-line gap-1">
                          {heroSlidesMeta.map(slideItem => {
                            const slideOn = themeCustom?.[slideItem.showKey] !== false;
                            return (
                              <button
                                key={slideItem.num}
                                type="button"
                                onClick={() => setHeroSlideSubTab(slideItem.num)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                  heroSlideSubTab === slideItem.num
                                    ? 'bg-store-primary text-white shadow-2xs'
                                    : 'text-store-muted hover:text-store-text'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    slideOn
                                      ? heroSlideSubTab === slideItem.num
                                        ? 'bg-emerald-300'
                                        : 'bg-emerald-500'
                                      : 'bg-store-muted/40'
                                  }`}
                                />
                                <span>شريحة {slideItem.num}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Per-Slide Visibility Toggle */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-store-card border border-store-line">
                        <div>
                          <div className="text-xs font-bold text-store-text">
                            إظهار شريحة {activeSlideMeta.num} في واجهة المتجر
                          </div>
                          <div className="text-[10px] text-store-muted">
                            يمكنك إيقاف هذه الشريحة لإخفائها، أو ترك الحقول فارغة للاعتماد على النص الافتراضي.
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={isSlideEnabled}
                          onChange={v => handleToggleFeature(activeSlideMeta.showKey, v)}
                          size="sm"
                        />
                      </div>

                      {isSlideEnabled ? (
                        <div className="space-y-2.5 text-xs">
                          <div>
                            <label className="block font-bold text-store-muted mb-1">الوسم الترويجي الصغير (Tag):</label>
                            <input
                              type="text"
                              value={(themeCustom?.[activeSlideMeta.tagKey] as string) ?? ''}
                              onChange={e => handleToggleFeature(activeSlideMeta.tagKey, e.target.value)}
                              placeholder={activeSlideMeta.tagPlaceholder}
                              className="w-full text-xs font-medium p-2 rounded-xl border border-store-line bg-store-card text-store-text placeholder:text-store-muted focus:outline-none focus:ring-2 focus:ring-store-primary"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="block font-bold text-store-muted mb-1">العنوان الرئيسي (Title):</label>
                              <input
                                type="text"
                                value={(themeCustom?.[activeSlideMeta.titleKey] as string) ?? ''}
                                onChange={e => handleToggleFeature(activeSlideMeta.titleKey, e.target.value)}
                                placeholder={activeSlideMeta.titlePlaceholder}
                                className="w-full text-xs font-medium p-2 rounded-xl border border-store-line bg-store-card text-store-text placeholder:text-store-muted focus:outline-none focus:ring-2 focus:ring-store-primary"
                              />
                            </div>
                            <div>
                              <label className="block font-bold text-store-muted mb-1">الكلمة المميزة (لون الهوية البارز):</label>
                              <input
                                type="text"
                                value={(themeCustom?.[activeSlideMeta.highlightKey] as string) ?? ''}
                                onChange={e => handleToggleFeature(activeSlideMeta.highlightKey, e.target.value)}
                                placeholder={activeSlideMeta.highlightPlaceholder}
                                className="w-full text-xs font-medium p-2 rounded-xl border border-store-line bg-store-card text-store-text placeholder:text-store-muted focus:outline-none focus:ring-2 focus:ring-store-primary"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block font-bold text-store-muted mb-1">الوصف الترويجي (Subtitle):</label>
                            <textarea
                              rows={2}
                              value={(themeCustom?.[activeSlideMeta.subtitleKey] as string) ?? ''}
                              onChange={e => handleToggleFeature(activeSlideMeta.subtitleKey, e.target.value)}
                              placeholder={activeSlideMeta.subtitlePlaceholder}
                              className="w-full text-xs font-medium p-2 rounded-xl border border-store-line bg-store-card text-store-text placeholder:text-store-muted focus:outline-none focus:ring-2 focus:ring-store-primary resize-none"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-store-muted mb-1">نص زر الإجراء (CTA Button):</label>
                            <input
                              type="text"
                              value={(themeCustom?.[activeSlideMeta.ctaKey] as string) ?? ''}
                              onChange={e => handleToggleFeature(activeSlideMeta.ctaKey, e.target.value)}
                              placeholder={activeSlideMeta.ctaPlaceholder}
                              className="w-full text-xs font-medium p-2 rounded-xl border border-store-line bg-store-card text-store-text placeholder:text-store-muted focus:outline-none focus:ring-2 focus:ring-store-primary"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl border border-dashed border-store-line bg-store-card-subtle text-center text-xs font-medium text-store-muted">
                          شريحة {activeSlideMeta.num} معطلة حالياً ولن تظهر للزوار في واجهة المتجر.
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="p-4 rounded-xl border border-dashed border-store-line bg-store-card text-center text-xs font-medium text-store-muted">
                      قسم بنرات العروض بالكامل معطل حالياً ولن يظهر للزوار؛ فعّله من المفتاح أعلاه للتحكم في الشرائح.
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Tab 2: Trust Badges Master Switch, Individual Toggles & Texts */}
            {textTab === 'trust' && (
              <div className="space-y-3 bg-store-card-subtle/70 p-3.5 rounded-2xl border border-store-line text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-store-card border border-store-line">
                  <div>
                    <div className="text-xs font-bold text-store-text">تفعيل شريط الطمأنينة وشارات الثقة (Trust Strip)</div>
                    <div className="text-[10px] text-store-muted">تأكيد أسعار المحل الرسمية، التوصيل السريع، الدفع الآمن، والمعاينة</div>
                  </div>
                  <ToggleSwitch
                    checked={themeCustom?.showTrustBadges !== false}
                    onChange={v => handleToggleFeature('showTrustBadges', v)}
                    size="sm"
                  />
                </div>

                {themeCustom?.showTrustBadges !== false ? (
                  <>
                    <div className="p-2.5 bg-store-primary-light/60 border border-store-primary/20 rounded-xl text-[11px] text-store-text font-medium">
                      تحكّم في إظهار أو إخفاء أي شارة ثقة بمفتاح التشغيل؛ وترك الحقول فارغة يعتمد النص الافتراضي الظاهر في المتجر:
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {[
                    {
                      num: 1,
                      label: 'الشارة 1 (التوصيل السريع)',
                      showKey: 'showTrustBadge1' as keyof StoreThemeCustom,
                      titleKey: 'trustBadge1Title' as keyof StoreThemeCustom,
                      descKey: 'trustBadge1Desc' as keyof StoreThemeCustom,
                      titlePlaceholder: 'توصيل فوري سريع',
                      descPlaceholder: 'من رف المحل لباب بيتك',
                      icon: <Truck className="w-3.5 h-3.5 text-emerald-600" />,
                    },
                    {
                      num: 2,
                      label: 'الشارة 2 (ضمان الأسعار)',
                      showKey: 'showTrustBadge2' as keyof StoreThemeCustom,
                      titleKey: 'trustBadge2Title' as keyof StoreThemeCustom,
                      descKey: 'trustBadge2Desc' as keyof StoreThemeCustom,
                      titlePlaceholder: 'أسعار الكاشير الرسمية',
                      descPlaceholder: 'نفس أسعار المحل بدون أي زيادة',
                      icon: <ShieldCheck className="w-3.5 h-3.5 text-store-primary" />,
                    },
                    {
                      num: 3,
                      label: 'الشارة 3 (الدفع المرن)',
                      showKey: 'showTrustBadge3' as keyof StoreThemeCustom,
                      titleKey: 'trustBadge3Title' as keyof StoreThemeCustom,
                      descKey: 'trustBadge3Desc' as keyof StoreThemeCustom,
                      titlePlaceholder: 'دفع مرن وسهل',
                      descPlaceholder: 'كاش عند الاستلام أو إنستاباي ومحافظ',
                      icon: <Smartphone className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />,
                    },
                    {
                      num: 4,
                      label: 'الشارة 4 (المعاينة عند الاستلام)',
                      showKey: 'showTrustBadge4' as keyof StoreThemeCustom,
                      titleKey: 'trustBadge4Title' as keyof StoreThemeCustom,
                      descKey: 'trustBadge4Desc' as keyof StoreThemeCustom,
                      titlePlaceholder: 'معاينة عند الاستلام',
                      descPlaceholder: 'حق مراجعة طلبك قبل الاستلام',
                      icon: <RotateCcw className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
                    },
                  ].map(badge => {
                    const isBadgeOn = themeCustom?.[badge.showKey] !== false;
                    return (
                      <div
                        key={badge.num}
                        className={`p-3 rounded-2xl border transition-all space-y-2 ${
                          isBadgeOn
                            ? 'bg-store-card border-store-line shadow-2xs'
                            : 'bg-store-card-subtle border-dashed border-store-line opacity-65'
                        }`}
                      >
                        <div className="flex items-center justify-between pb-1.5 border-b border-store-line/60">
                          <div className="font-bold text-store-text flex items-center gap-1.5">
                            {badge.icon}
                            <span>{badge.label}:</span>
                          </div>
                          <ToggleSwitch
                            checked={isBadgeOn}
                            onChange={v => handleToggleFeature(badge.showKey, v)}
                            size="sm"
                          />
                        </div>
                        {isBadgeOn ? (
                          <>
                            <input
                              type="text"
                              value={(themeCustom?.[badge.titleKey] as string) ?? ''}
                              onChange={e => handleToggleFeature(badge.titleKey, e.target.value)}
                              placeholder={badge.titlePlaceholder}
                              className="w-full text-xs font-bold p-1.5 rounded-lg border border-store-line bg-store-card text-store-text placeholder:text-store-muted focus:outline-none focus:ring-2 focus:ring-store-primary"
                            />
                            <input
                              type="text"
                              value={(themeCustom?.[badge.descKey] as string) ?? ''}
                              onChange={e => handleToggleFeature(badge.descKey, e.target.value)}
                              placeholder={badge.descPlaceholder}
                              className="w-full text-xs p-1.5 rounded-lg border border-store-line bg-store-card text-store-muted placeholder:text-store-muted/75 focus:outline-none focus:ring-2 focus:ring-store-primary"
                            />
                          </>
                        ) : (
                          <div className="text-[11px] text-store-muted font-medium py-3 text-center">
                            هذه الشارة معطلة حالياً ولن تظهر في المتجر
                          </div>
                        )}
                      </div>
                    );
                  })}
                    </div>
                  </>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-store-line bg-store-card text-center text-xs font-medium text-store-muted">
                    شريط شارات الثقة بالكامل معطل حالياً ولن يظهر للزوار؛ فعّله من المفتاح أعلاه للتحكم في الشارات.
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Quick Filter Cards Master Switch, Individual Toggles & Texts */}
            {textTab === 'stories' && (
              <div className="space-y-3 bg-store-card-subtle/70 p-3.5 rounded-2xl border border-store-line text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-store-card border border-store-line">
                  <div>
                    <div className="text-xs font-bold text-store-text">تفعيل شريط العروض والتصفية السريعة (Quick Filters)</div>
                    <div className="text-[10px] text-store-muted">بطاقات تفاعلية أفقية أعلى المتجر للوصول السريع للعروض والأقسام</div>
                  </div>
                  <ToggleSwitch
                    checked={themeCustom?.showStoriesBar !== false}
                    onChange={v => handleToggleFeature('showStoriesBar', v)}
                    size="sm"
                  />
                </div>

                {themeCustom?.showStoriesBar !== false ? (
                  <>
                    <div className="p-2.5 bg-store-primary-light/60 border border-store-primary/20 rounded-xl text-[11px] text-store-text font-medium">
                      يمكنك تفعيل أو إيقاف أي بطاقة تصفية سريعة بشكل منفرد بمفتاح التشغيل، وتعديل عنوانها وشارتها لتناسب نشاط محلك:
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {[
                    {
                      label: 'بطاقة 1 (عروض حصرية)',
                      showKey: 'showStoryDeals' as keyof StoreThemeCustom,
                      titleKey: 'storyDealsTitle' as keyof StoreThemeCustom,
                      badgeKey: 'storyDealsBadge' as keyof StoreThemeCustom,
                      titlePlaceholder: 'عروض حصرية',
                      badgePlaceholder: 'خصومات',
                      icon: <Flame className="w-3.5 h-3.5 text-rose-500" />,
                    },
                    {
                      label: 'بطاقة 2 (الأكثر طلباً)',
                      showKey: 'showStoryBestSellers' as keyof StoreThemeCustom,
                      titleKey: 'storyBestSellersTitle' as keyof StoreThemeCustom,
                      badgeKey: 'storyBestSellersBadge' as keyof StoreThemeCustom,
                      titlePlaceholder: 'الأكثر طلباً',
                      badgePlaceholder: 'رائج',
                      icon: <Award className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />,
                    },
                    {
                      label: 'بطاقة 3 (وصل حديثاً)',
                      showKey: 'showStoryNewArrivals' as keyof StoreThemeCustom,
                      titleKey: 'storyNewArrivalsTitle' as keyof StoreThemeCustom,
                      badgeKey: 'storyNewArrivalsBadge' as keyof StoreThemeCustom,
                      titlePlaceholder: 'وصل حديثاً',
                      badgePlaceholder: 'جديد',
                      icon: <Sparkles className="w-3.5 h-3.5 text-emerald-500" />,
                    },
                    {
                      label: 'بطاقة 4 (شحن مجاني)',
                      showKey: 'showStoryFreeDelivery' as keyof StoreThemeCustom,
                      titleKey: 'storyFreeDeliveryTitle' as keyof StoreThemeCustom,
                      badgeKey: 'storyFreeDeliveryBadge' as keyof StoreThemeCustom,
                      titlePlaceholder: 'شحن مجاني',
                      badgePlaceholder: 'توفير',
                      icon: <Truck className="w-3.5 h-3.5 text-cyan-500" />,
                    },
                    {
                      label: 'بطاقة 5 (توفير العائلة)',
                      showKey: 'showStoryCombos' as keyof StoreThemeCustom,
                      titleKey: 'storyCombosTitle' as keyof StoreThemeCustom,
                      badgeKey: 'storyCombosBadge' as keyof StoreThemeCustom,
                      titlePlaceholder: 'توفير العائلة',
                      badgePlaceholder: 'حزم توفير',
                      icon: <Percent className="w-3.5 h-3.5 text-pink-500" />,
                    },
                    {
                      label: 'بطاقة 6 (كافة الأصناف)',
                      showKey: 'showStoryAll' as keyof StoreThemeCustom,
                      titleKey: 'storyAllTitle' as keyof StoreThemeCustom,
                      badgeKey: 'storyAllBadge' as keyof StoreThemeCustom,
                      titlePlaceholder: 'كافة الأصناف',
                      badgePlaceholder: 'الكل',
                      icon: <LayoutGrid className="w-3.5 h-3.5 text-store-primary" />,
                    },
                  ].map(card => {
                    const isCardOn = themeCustom?.[card.showKey] !== false;
                    return (
                      <div
                        key={card.showKey}
                        className={`p-3 rounded-2xl border transition-all space-y-2 ${
                          isCardOn
                            ? 'bg-store-card border-store-line shadow-2xs'
                            : 'bg-store-card-subtle border-dashed border-store-line opacity-65'
                        }`}
                      >
                        <div className="flex items-center justify-between pb-1.5 border-b border-store-line/60">
                          <div className="flex items-center gap-1.5 font-bold text-store-text">
                            {card.icon}
                            <span>{card.label}</span>
                          </div>
                          <ToggleSwitch
                            checked={isCardOn}
                            onChange={v => handleToggleFeature(card.showKey, v)}
                            size="sm"
                          />
                        </div>
                        {isCardOn ? (
                          <>
                            <div>
                              <label className="block text-[10px] text-store-muted mb-0.5 font-medium">العنوان:</label>
                              <input
                                type="text"
                                value={(themeCustom?.[card.titleKey] as string) ?? ''}
                                onChange={e => handleToggleFeature(card.titleKey, e.target.value)}
                                placeholder={card.titlePlaceholder}
                                className="w-full p-1.5 rounded-lg border border-store-line text-xs font-bold bg-store-card text-store-text placeholder:text-store-muted"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-store-muted mb-0.5 font-medium">الشارة المصغرة:</label>
                              <input
                                type="text"
                                value={(themeCustom?.[card.badgeKey] as string) ?? ''}
                                onChange={e => handleToggleFeature(card.badgeKey, e.target.value)}
                                placeholder={card.badgePlaceholder}
                                className="w-full p-1 rounded-lg border border-store-line text-[11px] text-store-muted placeholder:text-store-muted/75 bg-store-card"
                              />
                            </div>
                          </>
                        ) : (
                          <div className="text-[10px] text-store-muted font-medium py-2 text-center">
                            هذه البطاقة معطلة حالياً ولن تظهر في المتجر
                          </div>
                        )}
                      </div>
                    );
                  })}
                    </div>
                  </>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-store-line bg-store-card text-center text-xs font-medium text-store-muted">
                    شريط التصفية السريعة بالكامل معطل حالياً ولن يظهر للزوار؛ فعّله من المفتاح أعلاه للتحكم في البطاقات.
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Unified Cart, Delivery & Cross-Sell Controls */}
            {textTab === 'cart' && (
              <div className="space-y-3.5 bg-store-card-subtle/70 p-3.5 rounded-2xl border border-store-line text-xs">
                {/* 1. Free Shipping Bar Switch, Threshold & Unlocked Copy */}
                <div className="p-3 bg-store-card rounded-xl border border-store-line space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-cyan-600 flex-shrink-0" />
                      <div>
                        <div className="font-bold text-store-text text-xs">شريط التوصيل المجاني التحفيزي بالسلة</div>
                        <div className="text-[10px] text-store-muted">شريط تقدم يحفز العميل على إكمال مشترياته لكسب شحن مجاني</div>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={themeCustom?.showFreeShippingBar !== false}
                      onChange={val => handleToggleFeature('showFreeShippingBar', val)}
                      size="sm"
                    />
                  </div>

                  {themeCustom?.showFreeShippingBar !== false && (
                    <div className="pt-2.5 border-t border-store-line/70 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <label className="text-store-muted font-bold">الحد الأدنى للشحن المجاني (بالجنيه):</label>
                        <div className="flex items-center gap-1.5 w-32">
                          <input
                            type="number"
                            min="50"
                            step="10"
                            value={themeCustom?.freeShippingThresholdEgp ?? 250}
                            onChange={e => handleToggleFeature('freeShippingThresholdEgp', Math.max(1, Number(e.target.value) || 250))}
                            className="w-full text-center text-xs font-bold p-1.5 rounded-xl border border-store-line bg-store-card-subtle text-store-text focus:outline-none focus:ring-2 focus:ring-store-primary"
                          />
                          <span className="text-[10px] font-bold text-store-muted">ج.م</span>
                        </div>
                      </div>
                      <div>
                        <label className="block font-bold text-store-muted mb-1">رسالة تحقيق التوصيل المجاني بالسلة:</label>
                        <input
                          type="text"
                          value={themeCustom?.freeShippingUnlockedText ?? ''}
                          onChange={e => handleToggleFeature('freeShippingUnlockedText', e.target.value)}
                          placeholder="مبروك! حصلت على توصيل مجاني لطلبك"
                          className="w-full text-xs font-bold p-2 rounded-xl border border-store-line bg-store-card-subtle text-store-text placeholder:text-store-muted focus:outline-none focus:ring-2 focus:ring-store-primary"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Cross-Sell Toggle, Source Selector & Title */}
                <div className="p-3 bg-store-card rounded-xl border border-store-line space-y-2.5">
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-store-line/60">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-violet-600 flex-shrink-0" />
                      <div>
                        <span className="font-bold text-store-text text-xs">اقتراحات إكمال الطلب في السلة (Cross-Sell)</span>
                        <p className="text-[10px] text-store-muted">عرض قسم "يكتمل طلبك بهذه الأصناف" أسفل السلة لرفع متوسط الفاتورة</p>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={themeCustom?.showCartCrossSell !== false}
                      onChange={val => handleToggleFeature('showCartCrossSell', val)}
                      size="sm"
                    />
                  </div>

                  {themeCustom?.showCartCrossSell !== false && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => handleToggleFeature('crossSellSource', 'featured')}
                          className={`p-2.5 rounded-xl border text-right cursor-pointer transition-all ${
                            (themeCustom?.crossSellSource || 'featured') === 'featured'
                              ? 'border-2 border-store-primary bg-store-primary-light/40 shadow-xs'
                              : 'border-store-line bg-store-card-subtle hover:bg-store-card text-store-muted'
                          }`}
                        >
                          <div className="font-bold text-xs text-store-text flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            <span>الأصناف المميزة بنجمة (مُوصى به)</span>
                          </div>
                          <p className="text-[10px] text-store-muted mt-1 leading-relaxed">
                            يقترح فقط الأصناف المميزة بنجمة من تبويب إدارة الأصناف.
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleFeature('crossSellSource', 'all')}
                          className={`p-2.5 rounded-xl border text-right cursor-pointer transition-all ${
                            themeCustom?.crossSellSource === 'all'
                              ? 'border-2 border-store-primary bg-store-primary-light/40 shadow-xs'
                              : 'border-store-line bg-store-card-subtle hover:bg-store-card text-store-muted'
                          }`}
                        >
                          <div className="font-bold text-xs text-store-text flex items-center gap-1.5">
                            <Package className="w-3.5 h-3.5 text-store-primary" />
                            <span>تلقائي من كافة أصناف المحل</span>
                          </div>
                          <p className="text-[10px] text-store-muted mt-1 leading-relaxed">
                            يقترح أصنافاً متوفرة بالمخزن تلقائياً دون تحديد مسبق.
                          </p>
                        </button>
                      </div>

                      <div>
                        <label className="block font-bold text-store-muted mb-1">عنوان قسم اقتراحات زيادة السلة:</label>
                        <input
                          type="text"
                          value={themeCustom?.cartCrossSellTitle ?? ''}
                          onChange={e => handleToggleFeature('cartCrossSellTitle', e.target.value)}
                          placeholder="يكتمل طلبك بهذه الأصناف:"
                          className="w-full text-xs font-bold p-2 rounded-xl border border-store-line bg-store-card-subtle text-store-text placeholder:text-store-muted focus:outline-none focus:ring-2 focus:ring-store-primary"
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* 3. WhatsApp Direct Order Toggle */}
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-store-card border border-store-line">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-store-text">زر الطلب الفوري عبر واتساب في السلة</div>
                      <div className="text-[10px] text-store-muted">إتاحة إرسال تفاصيل السلة كرسالة واتساب منسقة لرقم المحل</div>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={themeCustom?.showWhatsAppQuickOrder !== false}
                    onChange={val => handleToggleFeature('showWhatsAppQuickOrder', val)}
                    size="sm"
                  />
                </div>
              </div>
            )}

            {/* Tab 5: Top Announcement Ticker */}
            {textTab === 'announcement' && (
              <div className="space-y-3 bg-store-card-subtle/70 p-3.5 rounded-2xl border border-store-line text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-store-card border border-store-line">
                  <div>
                    <div className="text-xs font-bold text-store-text">إظهار شريط الإعلانات العلوي في رأس المتجر</div>
                    <div className="text-[10px] text-store-muted">
                      تفعيل أو إيقاف الشريط العلوي بالكامل بضغطة واحدة
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={themeCustom?.showAnnouncementBar !== false}
                    onChange={v => handleToggleFeature('showAnnouncementBar', v)}
                    size="sm"
                  />
                </div>

                {themeCustom?.showAnnouncementBar !== false ? (
                  <div>
                    <label className="block font-bold text-store-muted mb-1">
                      نص الشريط الإعلاني الترويجي أعلى الصفحة (Announcement Bar):
                    </label>
                    <input
                      type="text"
                      value={themeCustom?.announcementText ?? ''}
                      onChange={e => handleToggleFeature('announcementText', e.target.value)}
                      placeholder={store.welcome_message || 'توصيل مجاني للطلبات فوق 250 ج.م | أسعار رسمية بضمان الكاشير'}
                      className="w-full text-xs font-bold p-2.5 rounded-xl border border-store-line bg-store-card text-store-text placeholder:text-store-muted focus:outline-none focus:ring-2 focus:ring-store-primary"
                    />
                    <p className="text-[10px] text-store-muted mt-1">
                      يظهر كشريط مميز أعلى رأس المتجر يلفت انتباه الزائر فور دخوله (اتركه فارغاً للاعتماد على رسالة الترحيب العامة).
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl border border-dashed border-store-line bg-store-card-subtle text-center text-xs font-medium text-store-muted">
                    الشريط الإعلاني العلوي معطل حالياً ولن يظهر للزوار في المتجر.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. Curated Color Themes Library */}
          <div className="bg-store-card rounded-3xl border border-store-line p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-store-line">
              <div>
                <h4 className="title-4 font-semibold text-store-text flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-store-primary" />
                  <span>مكتبة السمات اللونية المعتمدة ({Object.keys(THEME_PRESETS_CONFIG).length} سمة احترافية)</span>
                </h4>
                <p className="text-xs text-store-muted mt-0.5">
                  كل سمة مصممة بتباين مدروس يضمن وضوح الأسعار والأزرار في جميع الإضاءات
                </p>
              </div>
            </div>

            {/* Industry Filter Pills (Wrapped cleanly so zero pill is clipped) */}
            <div className="flex flex-wrap items-center gap-1.5 pb-1">
              {THEME_INDUSTRY_FILTERS.map(f => {
                const active = industryFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setIndustryFilter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex-shrink-0 transition-all cursor-pointer border ${
                      active
                        ? 'bg-store-primary !text-white border-store-primary shadow-xs'
                        : 'bg-store-card-subtle text-store-muted hover:text-store-text border-store-line'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            {/* Smart Recommended Template Strip */}
            {recommendedLayoutOption && activeTheme.recommendedTemplate !== activeLayout && (
              <div className="p-3 rounded-2xl bg-store-primary-light/65 border border-store-primary/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="text-xs text-store-text flex items-center gap-2 min-w-0">
                  <LayoutGrid className="w-4 h-4 text-store-primary flex-shrink-0" strokeWidth={1.75} />
                  <span className="leading-snug">
                    سمة <strong>{activeTheme.name}</strong> مصممة لتتألق مع{' '}
                    <strong className="text-store-primary">{recommendedLayoutOption.name}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleLayoutChange(activeTheme.recommendedTemplate)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-store-primary hover:bg-store-primary-hover text-store-primary-contrast text-xs font-semibold transition-colors cursor-pointer flex-shrink-0 whitespace-nowrap"
                >
                  تطبيق القالب المقترح
                </button>
              </div>
            )}

            {/* Custom Brand Color Override Bar */}
            <div className="p-3.5 rounded-2xl bg-store-card-subtle border border-store-line flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <label htmlFor="studio-custom-primary-picker" className="text-xs font-semibold text-store-text flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-store-primary flex-shrink-0" strokeWidth={1.75} />
                    <span>لون علامتك التجارية الخاص (اختياري)</span>
                  </label>
                  <p className="text-[11px] text-store-muted leading-snug">
                    يحسب النظام تلقائياً درجات التمرير وتباين النصوص <span dir="ltr" className="font-mono font-semibold">WCAG AA</span> فوق اللون المختار
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
                  {['#004D3F', '#0F1F4B', '#991B1B', '#4C1D95', '#0F4C5C', '#B45309'].map(hex => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => handleToggleFeature('customPrimaryHex', hex)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                        themeCustom?.customPrimaryHex?.toUpperCase() === hex
                          ? 'scale-110 border-store-text ring-2 ring-store-primary/30'
                          : 'border-white/80 hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex }}
                      title={`اختيار ${hex}`}
                      aria-label={`اختيار اللون ${hex}`}
                    />
                  ))}

                  <div className="flex items-center gap-1.5 bg-store-card border border-store-line px-2 py-1 rounded-xl">
                    <input
                      id="studio-custom-primary-picker"
                      name="customPrimaryHex"
                      type="color"
                      value={themeCustom?.customPrimaryHex || activeTheme.primary}
                      onChange={e => handleToggleFeature('customPrimaryHex', e.target.value.toUpperCase())}
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                      title="اختيار لون مخصص"
                    />
                    <span dir="ltr" className="font-mono text-xs font-semibold text-store-text tabular-nums">
                      {activeTheme.primary}
                    </span>
                  </div>

                  {themeCustom?.customPrimaryHex && (
                    <button
                      type="button"
                      onClick={() => handleToggleFeature('customPrimaryHex', null)}
                      className="min-h-[32px] px-2.5 py-1 rounded-xl border border-store-line bg-store-card hover:bg-rose-50 dark:hover:bg-rose-500/15 text-xs font-semibold text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                    >
                      استعادة الافتراضي
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Theme Cards Grid (Zero Swatch-Overlap Badges + Zero Orphan Slot) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredPresets.map((preset, idx) => {
                const isSelected = activeTheme.id === preset.id;
                const spanFullWidth =
                  filteredPresets.length === 1 || (filteredPresets.length % 2 === 1 && idx === 0);

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.id)}
                    className={`group p-3.5 rounded-2xl border cursor-pointer transition-all btn-spring text-right space-y-2.5 ${
                      spanFullWidth ? 'sm:col-span-2' : ''
                    } ${
                      isSelected
                        ? 'border-2 border-store-primary bg-store-primary-light/35 shadow-sm'
                        : 'border border-store-line hover:border-store-primary/60 bg-store-card hover:bg-store-card-subtle'
                    }`}
                  >
                    {/* Clean Unobstructed 4-Color Swatch Strip */}
                    <div className="h-7 rounded-xl overflow-hidden flex border border-black/10 dark:border-white/10">
                      {preset.swatches.map((color, sIdx) => (
                        <div
                          key={sIdx}
                          className="h-full flex-1 transition-transform duration-300 ease-rafiq group-hover:scale-[1.03]"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>

                    {/* Title + Inline Status Badge (Never collides with color swatches) */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-semibold text-xs text-store-text group-hover:text-store-primary transition-colors truncate">
                          {preset.name}
                        </div>

                        {isSelected ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-store-primary !text-white inline-flex items-center gap-1 flex-shrink-0">
                            <Check className="w-3 h-3 !text-white" strokeWidth={2.5} />
                            <span className="!text-white">مُفعّلة</span>
                          </span>
                        ) : preset.id === 'rafiq-dark' ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0E1312] text-[#5FBFA2] border border-[#2A3532] flex-shrink-0">
                            رفيق Dark
                          </span>
                        ) : preset.isDark ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 text-amber-300 border border-white/15 flex-shrink-0">
                            وضع ليلي
                          </span>
                        ) : preset.id === 'rafiq-official' ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#00372D] text-[#CED46A] flex-shrink-0">
                            الهوية الرسمية
                          </span>
                        ) : null}
                      </div>

                      <div className="text-[11px] text-store-muted font-medium line-clamp-1">
                        {preset.category}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* LEFT COLUMN (RTL): Sticky Live Interactive Sandbox with Mobile / Desktop Toggle */}
        <div ref={livePreviewRef} className="min-w-0 lg:col-span-5 lg:sticky lg:top-20 scroll-mt-20 space-y-4">
          {/* Device Toggle & Active Theme Summary */}
          <div className="bg-store-card rounded-3xl border border-store-line p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/20 flex-shrink-0"
                  style={{ backgroundColor: activeTheme.primary }}
                >
                  <Palette className="w-4 h-4 text-white" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-store-text truncate">{activeTheme.name}</div>
                  <div className="text-xs text-store-muted truncate">
                    {STORE_LAYOUT_TEMPLATES.find(t => t.id === activeLayout)?.name} • {activeCorner.name}
                  </div>
                </div>
              </div>

              {/* Mobile / Desktop Preview Switcher */}
              <div className="inline-flex items-center bg-store-card-subtle border border-store-line p-1 rounded-xl flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    previewDevice === 'mobile'
                      ? 'bg-store-primary !text-white'
                      : 'text-store-muted hover:text-store-text'
                  }`}
                  title="معاينة الموبايل"
                >
                  <Smartphone className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>موبايل</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    previewDevice === 'desktop'
                      ? 'bg-store-primary !text-white'
                      : 'text-store-muted hover:text-store-text'
                  }`}
                  title="معاينة الديسكتوب"
                >
                  <Monitor className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>كمبيوتر</span>
                </button>
              </div>
            </div>

            {/* Live Sandbox Frame (Protected from Admin Dark Mode overrides via data-preview-sandbox) */}
            <div data-preview-sandbox="true" className="flex justify-center pt-1">
              <div
                className={`w-full transition-all duration-300 border shadow-xl overflow-hidden ${
                  previewDevice === 'mobile' ? 'max-w-[320px] rounded-[28px]' : 'rounded-2xl'
                }`}
                style={{
                  borderColor: activeTheme.line,
                  backgroundColor: activeTheme.bg,
                }}
              >
                {/* Browser / Phone Top Chrome */}
                <div
                  className="px-3 py-2 border-b flex items-center justify-between gap-2 text-[10px]"
                  style={{
                    backgroundColor: activeTheme.cardSubtle,
                    borderColor: activeTheme.line,
                    color: activeTheme.muted,
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <div
                    dir="ltr"
                    className="px-2.5 py-0.5 rounded-md border text-[9px] font-mono truncate max-w-[190px]"
                    style={{
                      backgroundColor: activeTheme.cardBg,
                      borderColor: activeTheme.line,
                      color: activeTheme.text,
                    }}
                  >
                    {previewUrl}
                  </div>
                </div>

                {/* Mini Store Header */}
                <div
                  className="px-3 py-2.5 border-b flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: activeTheme.cardBg,
                    borderColor: activeTheme.line,
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="store-logo-frame w-7 h-7 bg-white border border-[#DCE1DC] flex items-center justify-center shadow-2xs overflow-hidden p-0.5 flex-shrink-0"
                      style={{
                        borderRadius: activeCorner.btnRadius,
                      }}
                    >
                      <img
                        src={store.logo_url || '/rafiq_logo.png'}
                        alt={storeName}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/rafiq_logo.png';
                        }}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-black truncate" style={{ color: activeTheme.text }}>
                        {storeName}
                      </div>
                      <div className="text-[9px] flex items-center gap-1 font-bold" style={{ color: activeTheme.secondary }}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeTheme.secondary }} />
                        <span>مفتوح الآن</span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold flex-shrink-0"
                    style={{
                      backgroundColor: activeTheme.primary,
                      color: activeTheme.primaryContrast,
                      borderRadius: activeCorner.btnRadius,
                    }}
                  >
                    <ShoppingBag className="w-3 h-3" strokeWidth={1.75} />
                    <span>السلة (2)</span>
                  </div>
                </div>

                {/* Mini Announcement Ticker (Reactive Preview) */}
                {themeCustom?.showAnnouncementBar !== false && (themeCustom?.announcementText || store.welcome_message) && (
                  <div
                    className="py-1 px-2 text-[8px] font-semibold text-center truncate flex items-center justify-center gap-1"
                    style={{
                      backgroundColor: activeTheme.primary,
                      color: activeTheme.primaryContrast,
                    }}
                  >
                    <Megaphone className="w-2.5 h-2.5 flex-shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{themeCustom?.announcementText || store.welcome_message}</span>
                  </div>
                )}

                {/* Mini Quick Filters Strip (Reactive Preview) */}
                {themeCustom?.showStoriesBar !== false && (() => {
                  const previewStories = [
                    { show: themeCustom?.showStoryDeals !== false, title: themeCustom?.storyDealsTitle || 'عروض حصرية' },
                    { show: themeCustom?.showStoryBestSellers !== false, title: themeCustom?.storyBestSellersTitle || 'الأكثر طلباً' },
                    { show: themeCustom?.showStoryNewArrivals !== false, title: themeCustom?.storyNewArrivalsTitle || 'وصل حديثاً' },
                    { show: themeCustom?.showStoryFreeDelivery !== false, title: themeCustom?.storyFreeDeliveryTitle || 'شحن مجاني' },
                    { show: themeCustom?.showStoryCombos !== false, title: themeCustom?.storyCombosTitle || 'توفير' },
                    { show: themeCustom?.showStoryAll !== false, title: themeCustom?.storyAllTitle || 'الكل' },
                  ].filter(s => s.show);

                  if (previewStories.length === 0) return null;

                  return (
                    <div className="px-2.5 pt-2 flex items-center gap-1.5 overflow-hidden">
                      {previewStories.slice(0, 4).map((story, sIdx) => (
                        <div
                          key={sIdx}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-semibold border flex-shrink-0"
                          style={{
                            borderColor: activeTheme.line,
                            backgroundColor: activeTheme.cardBg,
                            color: activeTheme.text,
                          }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeTheme.primary }} />
                          <span>{story.title}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {/* Mini Hero Strip (Reactive Preview) */}
                {themeCustom?.showPromoHero !== false && (() => {
                  const previewHeroSlides = [
                    {
                      show: themeCustom?.showHeroSlide1 !== false,
                      tag: themeCustom?.heroSlide1Tag || 'عروض اليوم',
                      title: themeCustom?.heroSlide1Title || storeName,
                      subtitle: themeCustom?.heroSlide1Subtitle || 'توصيل سريع بأسعار المحل الرسمية',
                      cta: themeCustom?.heroSlide1Cta || 'تسوّق الآن',
                    },
                    {
                      show: themeCustom?.showHeroSlide2 !== false,
                      tag: themeCustom?.heroSlide2Tag || 'توصيل فوري لباب البيت',
                      title: themeCustom?.heroSlide2Title || 'طلبك يوصلك أينما كنت',
                      subtitle: themeCustom?.heroSlide2Subtitle || 'فريق دليفري محترف لتسليم طلبك طازجاً',
                      cta: themeCustom?.heroSlide2Cta || 'ابدأ طلبك الآن',
                    },
                    {
                      show: themeCustom?.showHeroSlide3 !== false,
                      tag: themeCustom?.heroSlide3Tag || 'ضمان الأسعار والجودة',
                      title: themeCustom?.heroSlide3Title || 'أسعار الكاشير الرسمية',
                      subtitle: themeCustom?.heroSlide3Subtitle || 'مزامنة لحظية مع مخزن المحل',
                      cta: themeCustom?.heroSlide3Cta || 'تصفح كافة الأصناف',
                    },
                  ].filter(s => s.show);

                  const activePreviewHero = previewHeroSlides[0];
                  if (!activePreviewHero) return null;

                  return (
                    <div className="p-2.5 pb-0">
                      <div
                        className="p-3 flex items-center justify-between gap-2"
                        style={{
                          backgroundColor: activeTheme.primary,
                          color: activeTheme.primaryContrast,
                          borderRadius: activeCorner.cardRadius,
                        }}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <span
                            className="inline-block text-[8px] font-semibold px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: activeTheme.accent,
                              color: activeTheme.accentContrast,
                            }}
                          >
                            {activePreviewHero.tag}
                          </span>
                          <div className="text-[11px] font-semibold truncate">
                            {activePreviewHero.title}
                          </div>
                          <div className="text-[9px] opacity-80 truncate">
                            {activePreviewHero.subtitle}
                          </div>
                        </div>
                        <div
                          className="px-2 py-1 text-[9px] font-semibold flex-shrink-0"
                          style={{
                            backgroundColor: activeTheme.accent,
                            color: activeTheme.accentContrast,
                            borderRadius: activeCorner.btnRadius,
                          }}
                        >
                          {activePreviewHero.cta}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Mini Trust Strip (Reactive Preview) */}
                {themeCustom?.showTrustBadges !== false && (() => {
                  const previewTrust = [
                    {
                      show: themeCustom?.showTrustBadge1 !== false,
                      title: themeCustom?.trustBadge1Title || 'توصيل سريع',
                      icon: <Truck className="w-2.5 h-2.5 flex-shrink-0" style={{ color: activeTheme.primary }} />,
                    },
                    {
                      show: themeCustom?.showTrustBadge2 !== false,
                      title: themeCustom?.trustBadge2Title || 'أسعار رسمية',
                      icon: <ShieldCheck className="w-2.5 h-2.5 text-emerald-600 flex-shrink-0" />,
                    },
                    {
                      show: themeCustom?.showTrustBadge3 !== false,
                      title: themeCustom?.trustBadge3Title || 'دفع مرن',
                      icon: <Smartphone className="w-2.5 h-2.5 text-indigo-500 flex-shrink-0" />,
                    },
                    {
                      show: themeCustom?.showTrustBadge4 !== false,
                      title: themeCustom?.trustBadge4Title || 'معاينة الاستلام',
                      icon: <CheckCircle2 className="w-2.5 h-2.5 text-amber-500 flex-shrink-0" />,
                    },
                  ].filter(b => b.show);

                  if (previewTrust.length === 0) return null;

                  return (
                    <div
                      className="mx-2.5 mt-2 px-2 py-1 rounded-xl flex items-center justify-between gap-1 text-[7px] border"
                      style={{
                        borderColor: activeTheme.line,
                        backgroundColor: activeTheme.cardSubtle,
                        color: activeTheme.muted,
                      }}
                    >
                      {previewTrust.slice(0, 3).map((b, bIdx) => (
                        <span key={bIdx} className="flex items-center gap-0.5 font-bold truncate">
                          {b.icon}
                          <span className="truncate">{b.title}</span>
                        </span>
                      ))}
                    </div>
                  );
                })()}

                {/* Mini Product Grid Reflecting Active Template & Corner Style */}
                <div
                  className={`p-2.5 grid gap-2 ${
                    activeLayout === 'food'
                      ? 'grid-cols-1'
                      : previewGridCols
                  }`}
                >
                  {[
                    { name: activeLayout === 'food' ? 'وجبة شاورما دجاج عربي' : 'أرز مصري فاخر 1 كجم', price: activeLayout === 'food' ? '135.00' : '35.00', tag: '-15%', savings: 5, isAccent: false, isLowStock: false },
                    { name: activeLayout === 'food' ? 'برجر لحم مشوي كلاسيك' : 'زيت عباد الشمس 800 مل', price: activeLayout === 'food' ? '160.00' : '75.00', tag: 'مميز', isAccent: true, isLowStock: true },
                    ...(previewDevice === 'desktop' && activeLayout === 'compact'
                      ? [{ name: 'جبنة فيتا 500 جم', price: '42.00', tag: 'طازج', isAccent: false, isLowStock: false }]
                      : []),
                  ].map((item, idx) =>
                    activeLayout === 'food' ? (
                      <div
                        key={idx}
                        className="p-2 border flex items-center gap-2.5"
                        style={{
                          backgroundColor: activeTheme.cardBg,
                          borderColor: activeTheme.line,
                          ...cardRadiusStyle,
                        }}
                      >
                        <div
                          className="w-12 h-12 flex items-center justify-center border flex-shrink-0"
                          style={{
                            backgroundColor: activeTheme.cardSubtle,
                            borderColor: activeTheme.line,
                            borderRadius: activeCorner.surfaceRadius,
                          }}
                        >
                          <Package className="w-4 h-4 opacity-50" style={{ color: activeTheme.primaryInk }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[10px] font-semibold truncate" style={{ color: activeTheme.text }}>
                            {item.name}
                          </div>
                          <div className="text-[8px] mt-0.5" style={{ color: activeTheme.muted }}>
                            تجهيز 15–25 د
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[10px] font-semibold font-mono tabular-nums" style={{ color: activeTheme.primaryInk }}>
                              {item.price} ج.م
                            </span>
                            <div
                              className="w-5 h-5 flex items-center justify-center"
                              style={{
                                backgroundColor: activeTheme.primary,
                                color: activeTheme.primaryContrast,
                                ...btnRadiusStyle,
                              }}
                            >
                              <Plus className="w-3 h-3" />
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        key={idx}
                        className="p-2 border flex flex-col justify-between gap-1.5"
                        style={{
                          backgroundColor: activeTheme.cardBg,
                          borderColor: activeTheme.line,
                          ...cardRadiusStyle,
                        }}
                      >
                        <div
                          className={`relative flex items-center justify-center border ${
                            activeLayout === 'boutique' ? 'h-20' : activeLayout === 'compact' ? 'h-12' : 'h-14'
                          }`}
                          style={{
                            backgroundColor: activeTheme.cardSubtle,
                            borderColor: activeTheme.line,
                            borderRadius: activeCorner.surfaceRadius,
                          }}
                        >
                          <Package className="w-5 h-5 opacity-45" style={{ color: activeTheme.primaryInk }} />
                          <span
                            className="absolute top-1 right-1 px-1.5 py-0.5 rounded text-[8px] font-semibold"
                            style={{
                              backgroundColor: item.isAccent ? activeTheme.accent : activeTheme.secondary,
                              color: item.isAccent ? activeTheme.accentContrast : activeTheme.secondaryContrast,
                            }}
                          >
                            {themeCustom?.showSavingsBadge !== false && item.savings ? `وفر ${item.savings} ج.م` : item.tag}
                          </span>

                          {themeCustom?.showLowStockBadge !== false && item.isLowStock && (
                            <span className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-amber-600 text-white text-[7px] font-semibold">
                              متبقي 3
                            </span>
                          )}

                          {themeCustom?.showWishlist !== false && (
                            <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white/90 flex items-center justify-center text-rose-500">
                              <Heart className="w-2.5 h-2.5 fill-current" />
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="text-[10px] font-semibold truncate" style={{ color: activeTheme.text }}>
                            {item.name}
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[10px] font-semibold font-mono tabular-nums" style={{ color: activeTheme.primaryInk }}>
                              {item.price} ج.م
                            </span>
                            <div
                              className="w-5 h-5 flex items-center justify-center"
                              style={{
                                backgroundColor: activeTheme.primary,
                                color: activeTheme.primaryContrast,
                                ...btnRadiusStyle,
                              }}
                            >
                              <Plus className="w-3 h-3" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>

                {/* Mini Branded Footer */}
                <div
                  className="px-3 py-2 border-t text-center text-[9px]"
                  style={{
                    backgroundColor: activeTheme.footerBg,
                    color: activeTheme.footerText,
                    borderColor: activeTheme.footerLine,
                  }}
                >
                  <div className="font-bold truncate">{storeName} • مشغّل بواسطة رفيق</div>
                </div>
              </div>
            </div>

            {/* Active Palette Tokens Readout */}
            <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-store-line">
              {[
                { label: 'الأساسي', hex: activeTheme.primary },
                { label: 'الثانوي', hex: activeTheme.secondary },
                { label: 'اللمسة', hex: activeTheme.accent },
                { label: 'الخلفية', hex: activeTheme.bg },
                { label: 'البطاقات', hex: activeTheme.cardBg },
                { label: 'الفوتر', hex: activeTheme.footerBg },
              ].map((sw, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1.5 p-1.5 rounded-xl bg-store-card-subtle border border-store-line"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15 flex-shrink-0"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <div className="min-w-0">
                    <div className="text-[9px] text-store-muted truncate">{sw.label}</div>
                    <div className="font-mono text-[9px] font-bold text-store-text" dir="ltr">
                      {sw.hex}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
