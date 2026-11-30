import React, { useEffect, useState } from 'react';

interface Props {
  isVisible: boolean;
  isExiting: boolean;
  isDarkSurface: boolean;
  storeSlug?: string;
  variant?: 'store' | 'admin';
  storeNameHint?: string;
}

/**
 * Calm Luxury Branded Splash Screen (Hallmark Floor + Motion-Design Calm Retail).
 * Runs exclusively with GPU-composited properties (transform / opacity), preserves
 * minimum brand dwell cleanly, extends seamlessly on slow connections, and respects
 * prefers-reduced-motion. Supports both Storefront and Merchant Admin portals.
 */
export const StoreLoaderSplash: React.FC<Props> = ({
  isVisible,
  isExiting,
  isDarkSurface,
  storeSlug,
  variant = 'store',
  storeNameHint,
}) => {
  const [isSlowNetwork, setIsSlowNetwork] = useState(false);

  useEffect(() => {
    if (!isVisible) {
      setIsSlowNetwork(false);
      return;
    }
    // Past 2.3s (still waiting for network), reassure user with sync status text (craft.md §6)
    const timer = window.setTimeout(() => {
      setIsSlowNetwork(true);
    }, 2300);
    return () => window.clearTimeout(timer);
  }, [isVisible]);

  if (!isVisible) return null;

  const isAdmin = variant === 'admin';
  const isOfficialDemo = !storeSlug || storeSlug === 'rafiq';
  const cleanStoreName =
    storeNameHint && storeNameHint.trim() && storeNameHint.trim().toLowerCase() !== 'test'
      ? storeNameHint.trim()
      : null;

  const headlineText = isAdmin
    ? cleanStoreName
      ? `لوحة تحكم ${cleanStoreName}`
      : 'لوحة تحكم المتجر'
    : isOfficialDemo
    ? 'متجر رفيق الرسمي'
    : 'جاري تجهيز المتجر';

  const statusText = isAdmin
    ? isSlowNetwork
      ? 'مزامنة الطلبات والإحصائيات من السحابة…'
      : 'جاري تجهيز أدوات الإدارة والطلبات…'
    : isSlowNetwork
    ? 'مزامنة أحدث الأسعار والأصناف من الكاشير…'
    : isOfficialDemo
    ? 'أهلاً بك، تسوّق بنفس أسعار المحل الرسمية'
    : 'تحضير العروض والأقسام لك…';

  const platformBadgeText = isAdmin
    ? 'بوابة إدارة التاجر في نظام رفيق'
    : 'نظام رفيق للمتاجر الإلكترونية';

  return (
    <div
      dir="rtl"
      role="status"
      aria-live="polite"
      aria-label={isAdmin ? 'جاري تحميل لوحة التحكم' : 'جاري تحميل المتجر'}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 select-none transition-[opacity,transform] duration-[380ms] ease-rafiq ${
        isExiting
          ? 'opacity-0 scale-[1.015] pointer-events-none'
          : 'opacity-100 scale-100'
      } ${
        isDarkSurface
          ? 'bg-[#0E1312] text-[#E6ECEA]'
          : 'bg-[#F5F7F5] text-[#0F172A]'
      }`}
    >
      {/* Ambient Layer: Subtle architectural dot watermark (calm stillness, zero dizzy motion) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isDarkSurface ? 'opacity-[0.06]' : 'opacity-[0.045]'
        }`}
        style={{
          backgroundImage: isDarkSurface
            ? 'radial-gradient(rgba(95, 191, 162, 0.75) 1px, transparent 1px)'
            : 'radial-gradient(rgba(0, 77, 63, 0.7) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Hairline center architectural frame */}
      <div className="relative z-10 w-full max-w-[320px] flex flex-col items-center text-center">
        {/* Layer 1 (Primary): Brand Emblem Pedestal with serene breathing halo */}
        <div className="relative flex items-center justify-center mb-6">
          <span
            aria-hidden="true"
            className={`splash-halo-ring absolute -inset-3 rounded-[28px] border ${
              isDarkSurface ? 'border-[#5FBFA2]/30' : 'border-[#004D3F]/20'
            }`}
          />
          <div
            className={`splash-emblem-enter relative w-20 h-20 rounded-3xl p-2.5 flex items-center justify-center border shadow-sm ${
              isDarkSurface
                ? 'bg-[#12302A] border-[#5FBFA2]/30'
                : 'bg-white border-[#DCE1DC]'
            }`}
          >
            <img
              src={isDarkSurface ? '/logo_white.png' : '/app_icon_512.png'}
              alt="شعار رفيق"
              width={56}
              height={56}
              className="w-14 h-14 object-contain"
            />
          </div>
        </div>

        {/* Layer 2 (Secondary): Staggered Headline & Tranquil Status */}
        <div className="splash-copy-enter space-y-1.5 w-full">
          <h1
            className={`text-lg sm:text-xl font-semibold tracking-tight ${
              isDarkSurface ? 'text-[#E6ECEA]' : 'text-[#00372D]'
            }`}
          >
            {headlineText}
          </h1>
          <p
            className={`text-xs sm:text-sm font-medium min-h-[1.25rem] transition-opacity duration-300 ${
              isDarkSurface ? 'text-[#93A19D]' : 'text-[#52605D]'
            }`}
          >
            {statusText}
          </p>
        </div>

        {/* Barcode-inspired GPU ScaleX Progress Rail (never animates width) */}
        <div
          aria-hidden="true"
          className={`splash-rail-enter relative mt-6 w-48 h-[3px] rounded-full overflow-hidden ${
            isDarkSurface ? 'bg-[#1C2423]' : 'bg-[#DCE1DC]'
          }`}
        >
          <div
            className={`splash-rail-fill absolute inset-0 rounded-full origin-right ${
              isExiting ? 'splash-rail-fill-done' : ''
            } ${
              isDarkSurface ? 'bg-[#5FBFA2]' : 'bg-[#004D3F]'
            }`}
          />
          <div
            className={`splash-rail-shimmer absolute inset-y-0 w-1/2 rounded-full ${
              isDarkSurface
                ? 'bg-gradient-to-l from-transparent via-white/35 to-transparent'
                : 'bg-gradient-to-l from-transparent via-white/55 to-transparent'
            }`}
          />
        </div>

        {/* Subtle platform signature */}
        <div
          className={`splash-copy-enter mt-7 inline-flex items-center gap-2 text-[11px] font-medium ${
            isDarkSurface ? 'text-[#93A19D]/75' : 'text-[#52605D]/80'
          }`}
        >
          <span>{platformBadgeText}</span>
        </div>
      </div>
    </div>
  );
};
