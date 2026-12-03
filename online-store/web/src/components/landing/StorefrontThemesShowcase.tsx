import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Store, SlidersHorizontal, ArrowLeft, Palette, ShoppingBag, BadgeCheck } from 'lucide-react';
import { THEME_SHOWCASE_ITEMS, type ThemeShowcaseItem } from './landingData';

export const StorefrontThemesShowcase: React.FC = () => {
  const [selectedTheme, setSelectedTheme] = useState<ThemeShowcaseItem>(THEME_SHOWCASE_ITEMS[0]);
  const [viewMode, setViewMode] = useState<'interactive-3d' | 'desktop-shot' | 'admin-shot'>(
    'interactive-3d'
  );

  const handleOpenStoreWithTheme = (presetId: string) => {
    try {
      window.localStorage.setItem('rafiq_active_theme_preset_v2', presetId);
      window.localStorage.removeItem('rafiq_active_theme_custom_v2');
    } catch {}
    window.location.assign('/rafiq');
  };

  return (
    <section
      id="store-themes"
      aria-label="منصة المتاجر الإلكترونية واستوديو الثيمات"
      className="scroll-mt-20 sm:scroll-mt-24 bg-[#FCFDFC] text-[#0B1A15] py-12 sm:py-20 border-b border-[#D4DFDA]"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-7 sm:space-y-10">
        {/* Header + Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
          <div className="max-w-2xl space-y-2 sm:space-y-3">
            <h2 className="text-2xl sm:text-5xl font-semibold text-[#0B1A15] leading-snug sm:leading-[1.35] tracking-tight">
              متجر أونلاين باسم محلك وبنفس ذوقك وألوانك.
            </h2>
            <p className="text-sm sm:text-lg text-[#475B54] leading-relaxed">
              اختار من 15 شكل بألوان مختلفة و5 تصميمات جاهزة تناسب نشاطك، وتابع كل
              الأوردرات والمبيعات من موبايلك وإنت في أي مكان.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="طريقة عرض منصة المتجر"
            className="flex sm:inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#E9F0EC] border border-[#D4DFDA] max-w-full overflow-x-auto no-scrollbar self-start lg:self-auto"
          >
            {[
              { id: 'interactive-3d' as const, label: 'تغيير الألوان لايف' },
              { id: 'desktop-shot' as const, label: 'شكل المتجر لزبونك' },
              { id: 'admin-shot' as const, label: 'لوحة متابعتك من الموبايل' },
            ].map(tab => {
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#004D3F] text-white'
                      : 'text-[#475B54] hover:text-[#0B1A15]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Right Controls (5 cols): Theme Swatch Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#004D3F]">
              <Palette className="w-4 h-4" strokeWidth={1.75} />
              <span>جرّب تبديل ألوان متجرك دلوقتي</span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-2.5">
              {THEME_SHOWCASE_ITEMS.map(item => {
                const isSelected = item.id === selectedTheme.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedTheme(item);
                      setViewMode('interactive-3d');
                    }}
                    className={`p-3 sm:p-3.5 rounded-2xl border text-right flex flex-col-reverse items-start sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 transition-colors duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#004D3F] text-white border-[#004D3F]'
                        : 'bg-[#F4F7F5] text-[#0B1A15] border-[#D4DFDA] hover:border-[#004D3F]/45'
                    }`}
                  >
                    <div className="min-w-0 w-full">
                      <div className="text-xs sm:text-sm font-semibold leading-snug">{item.name}</div>
                      <div
                        className={`text-[11px] sm:text-xs mt-0.5 leading-snug ${
                          isSelected ? 'text-[#B5CCC4]' : 'text-[#475B54]'
                        }`}
                      >
                        {item.sectorTag} · {item.templateLabel}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0" aria-hidden="true">
                      <span
                        className="w-4 h-4 rounded-full border border-white/30"
                        style={{ backgroundColor: item.primary }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white/30"
                        style={{ backgroundColor: item.accent }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Direct /rafiq Launch Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleOpenStoreWithTheme(selectedTheme.id)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#006D41] hover:bg-[#004D3F] text-white text-sm font-semibold btn-spring cursor-pointer"
              >
                <Store className="w-4 h-4 text-[#CED46A]" strokeWidth={1.75} />
                <span>افتح متجر /rafiq بالشكل ده</span>
                <ArrowLeft className="w-4 h-4" strokeWidth={2} />
              </button>

              <a
                href="/rafiq/admin?tab=theme"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#E9F0EC] hover:bg-[#DCE7E1] text-[#00372D] border border-[#D4DFDA] text-sm font-semibold btn-spring"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#004D3F]" strokeWidth={1.75} />
                <span>عدّل التصميم بنفسك</span>
              </a>
            </div>
          </div>

          {/* Left Visual Stage (7 cols) */}
          <div className="lg:col-span-7 min-w-0" style={{ perspective: '1200px' }}>
            <AnimatePresence mode="wait">
              {viewMode === 'interactive-3d' ? (
                <motion.div
                  key={`theme-${selectedTheme.id}`}
                  initial={{ opacity: 0, rotateX: 5, scale: 0.98 }}
                  animate={{ opacity: 1, rotateX: 0, scale: 1 }}
                  exit={{ opacity: 0, rotateX: -4, scale: 0.98 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-3xl border border-[#D4DFDA] p-4 sm:p-6 shadow-[0_24px_64px_rgba(0,45,35,0.1)]"
                  style={{ backgroundColor: selectedTheme.surface, color: selectedTheme.text }}
                >
                  {/* Simulated Live Mini-Storefront Window */}
                  <div className="space-y-4">
                    {/* Top Mini Header */}
                    <div
                      className="rounded-2xl p-3.5 border flex items-center justify-between gap-3"
                      style={{
                        backgroundColor: selectedTheme.cardSurface,
                        borderColor: selectedTheme.isDark ? 'rgba(255,255,255,0.12)' : '#DCE1DC',
                      }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-semibold flex-shrink-0"
                          style={{ backgroundColor: selectedTheme.primary }}
                        >
                          <Store className="w-4 h-4" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">
                            {selectedTheme.sampleTitle}
                          </div>
                          <div className="text-[11px] opacity-75 truncate">
                            {selectedTheme.templateLabel}
                          </div>
                        </div>
                      </div>

                      <span
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 flex-shrink-0"
                        style={{ backgroundColor: selectedTheme.primary }}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>السلة (2)</span>
                      </span>
                    </div>

                    {/* Theme Hero Banner */}
                    <div
                      className="rounded-2xl p-5 sm:p-6 text-white space-y-3"
                      style={{ backgroundColor: selectedTheme.primary }}
                    >
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
                        style={{
                          backgroundColor: selectedTheme.accent,
                          color: '#0B1A15',
                        }}
                      >
                        <BadgeCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>نفس أسعار المحل الرسمية</span>
                      </span>
                      <h3 className="text-xl sm:text-2xl font-semibold leading-snug">
                        اطلب اللي محتاجه من {selectedTheme.sampleTitle} دلوقتي
                      </h3>
                      <p className="text-xs sm:text-sm text-white/85 max-w-md">
                        ادفع كاش لما يوصلك أو بإنستاباي والمحافظ مع متابعة لحظية لأوردرك.
                      </p>
                    </div>

                    {/* 2 Mini Product Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        {
                          name: selectedTheme.sampleItem,
                          price: selectedTheme.samplePrice,
                          badge: 'الأكثر طلباً',
                        },
                        {
                          name: 'عرض توفير العائلة المتكامل',
                          price: '125.00 ج.م',
                          badge: 'متوفر بالمخزن',
                        },
                      ].map(prod => (
                        <div
                          key={prod.name}
                          className="rounded-2xl p-4 border flex flex-col justify-between gap-3"
                          style={{
                            backgroundColor: selectedTheme.cardSurface,
                            borderColor: selectedTheme.isDark
                              ? 'rgba(255,255,255,0.12)'
                              : '#DCE1DC',
                          }}
                        >
                          <div className="space-y-1.5">
                            <span
                              className="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold"
                              style={{
                                backgroundColor: selectedTheme.isDark
                                  ? 'rgba(255,255,255,0.1)'
                                  : '#E6F2ED',
                                color: selectedTheme.isDark ? '#5FBFA2' : selectedTheme.primary,
                              }}
                            >
                              {prod.badge}
                            </span>
                            <div className="text-sm font-semibold leading-snug">
                              {prod.name}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2">
                            <span
                              className="text-base font-semibold tabular-nums"
                              style={{
                                color: selectedTheme.isDark ? '#CED46A' : selectedTheme.primary,
                              }}
                            >
                              {prod.price}
                            </span>
                            <span
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                              style={{ backgroundColor: selectedTheme.secondary }}
                            >
                              + أضف
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.figure
                  key={viewMode}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-3xl bg-[#04110D] border border-[#D4DFDA] p-2.5 sm:p-3.5 shadow-[0_24px_64px_rgba(0,45,35,0.14)]"
                >
                  <div className="rounded-2xl overflow-hidden border border-white/10">
                    <img
                      src={
                        viewMode === 'desktop-shot'
                          ? '/showcase/store-desktop.webp'
                          : '/showcase/store-admin.webp'
                      }
                      alt={
                        viewMode === 'desktop-shot'
                          ? 'متجر رفيق الرسمي على شاشة الكمبيوتر'
                          : 'لوحة تحكم التاجر السحابية في متجر رفيق'
                      }
                      width={1280}
                      height={800}
                      loading="lazy"
                      className="w-full h-auto block object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 px-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#C3D8D0]">
                    <span>
                      {viewMode === 'desktop-shot'
                        ? 'لقطة حية من المتجر التجريبي الرسمي /rafiq'
                        : 'لقطة حية من لوحة متابعة المبيعات والطلبات /rafiq/admin'}
                    </span>
                    <a
                      href={viewMode === 'desktop-shot' ? '/rafiq' : '/rafiq/admin'}
                      className="text-[#CED46A] font-semibold hover:underline"
                    >
                      افتح الصفحة الآن
                    </a>
                  </figcaption>
                </motion.figure>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
