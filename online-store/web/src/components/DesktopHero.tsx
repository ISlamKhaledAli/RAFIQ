import React from 'react';
import {
  MapPin,
  Phone,
  MessageSquare,
  Flame,
  Truck,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  ArrowLeft,
} from 'lucide-react';
import type { Store } from '../types';
import type { StoreThemeCustom } from './ThemeInjector';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface Props {
  store: Store;
  themeCustom?: StoreThemeCustom | null;
  onExploreOffers?: () => void;
  onOpenDashboard?: () => void;
}

export const DesktopHero: React.FC<Props> = ({
  store,
  themeCustom,
  onExploreOffers,
  onOpenDashboard,
}) => {
  const isOfficialRafiqDemo = store.slug === 'rafiq';
  const showFlagshipBanner = isOfficialRafiqDemo && themeCustom?.showHeroSlide1 !== false;
  const hasContactInfo = Boolean(
    store.address?.trim() || store.phone?.trim() || store.whatsapp?.trim()
  );

  if (!showFlagshipBanner && !hasContactInfo) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mt-2.5 sm:mt-4 mb-2 sm:mb-4 space-y-3 sm:space-y-4">
      {/* Flagship Rafiq Brand Showcase Banner for Official Demo Store (Flat Surface, Zero Background Gradients) */}
      {showFlagshipBanner && (
        <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-store-primary text-store-primary-contrast border border-white/15 shadow-sm">
          {/* Architectural Barcode & Grid Motif */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.09]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="rafiq-hero-grid"
                width="38"
                height="38"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 38 0 L 0 0 0 38"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#rafiq-hero-grid)" />
            <g fill="#CED46A" opacity="0.55">
              <rect x="28" y="0" width="3" height="100%" />
              <rect x="36" y="0" width="1.5" height="100%" />
              <rect x="42" y="0" width="5" height="100%" />
              <rect x="52" y="0" width="2" height="100%" />
            </g>
          </svg>

          <div className="relative z-10 p-4 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
            {/* Right Editorial Brand Column (max-w-[680px] cap per B5) */}
            <div className="lg:col-span-7 space-y-2.5 sm:space-y-4 text-right w-full max-w-[680px]">
              <div className="flex flex-wrap items-center justify-start gap-2 sm:gap-3">
                <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl">
                  <img
                    src="/logo_white.png"
                    alt="شعار رفيق"
                    className="h-4 sm:h-5 w-auto object-contain"
                  />
                  <span className="caption-4 sm:caption-3 text-white whitespace-nowrap">هوية رفيق الرسمية</span>
                </div>
                <span className="inline-flex items-center gap-1.5 caption-5 sm:caption-4 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-store-accent/20 text-store-accent-light border border-store-accent/35 whitespace-nowrap">
                  <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-store-accent" strokeWidth={1.75} />
                  <span>{themeCustom?.heroSlide1Tag?.trim() || 'توصيل خلال 60 دقيقة'}</span>
                </span>
              </div>

              {/* Hero Heading: B5 Text Gradient (#FFFFFF -> #C8D6D0) + Meaningful Line Break */}
              <div className="space-y-1.5 sm:space-y-3 text-right">
                <h1 className="text-xl sm:text-4xl font-semibold leading-snug sm:leading-tight tracking-tight bg-gradient-to-l from-white to-[#C8D6D0] bg-clip-text text-transparent">
                  {themeCustom?.heroSlide1Title?.trim()
                    ? `${themeCustom.heroSlide1Title} ${themeCustom.heroSlide1Highlight || ''}`.trim()
                    : 'منصة التسوّق الرقمي لمتاجر رفيق الرسمية'}
                </h1>
                <p className="body-6 sm:body-3 text-white/85 leading-relaxed max-w-[680px]">
                  {themeCustom?.heroSlide1Subtitle?.trim() ||
                    'اطلب احتياجاتك بنفس أسعار الكاشير الرسمية مع الدفع عند الاستلام أو إنستاباي والمحافظ.'}
                </p>
              </div>

              {/* Action Buttons: One Primary CTA + One Secondary Action */}
              <div className="flex flex-wrap items-center justify-start gap-2.5 sm:gap-3 pt-1">
                {onExploreOffers && (
                  <button
                    type="button"
                    onClick={onExploreOffers}
                    className="inline-flex items-center gap-2 bg-store-accent hover:bg-store-accent-hover text-store-accent-contrast px-4 py-2.5 rounded-xl button-sm sm:button-md btn-spring cursor-pointer"
                  >
                    <Flame className="w-4 h-4" strokeWidth={1.75} />
                    <span>{themeCustom?.heroSlide1Cta?.trim() || 'استكشف العروض'}</span>
                    <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                )}

                {onOpenDashboard && (
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 px-3.5 py-2.5 rounded-xl button-sm btn-spring cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-store-accent" strokeWidth={1.75} />
                    <span>لوحة التاجر</span>
                  </button>
                )}
              </div>
            </div>

            {/* Left Architectural Feature Pillars Card (Desktop Only so Mobile stays Product-First!) */}
            <div className="hidden lg:block lg:col-span-5">
              <div className="rounded-2xl bg-black/20 border border-white/15 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-white/15">
                  <img
                    src="/logo_full_dark.png"
                    alt="رفيق"
                    className="h-7 w-auto object-contain"
                  />
                  <span className="inline-flex items-center gap-1.5 caption-4 text-emerald-100 bg-emerald-400/15 border border-emerald-300/25 px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                    متصل لحظياً
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3 border border-white/10">
                    <div className="w-9 h-9 rounded-lg bg-store-accent/20 text-store-accent flex items-center justify-center flex-shrink-0">
                      <Truck className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <div className="caption-3 text-white">توصيل سريع خلال 60 دقيقة</div>
                      <div className="caption-5 text-white/75 leading-snug">
                        اختيار منطقة التوصيل أو الاستلام من الفرع بسهولة
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3 border border-white/10">
                    <div className="w-9 h-9 rounded-lg bg-emerald-400/20 text-emerald-200 flex items-center justify-center flex-shrink-0">
                      <CreditCard className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <div className="caption-3 text-white">طرق دفع محلية مرنة</div>
                      <div className="caption-5 text-white/75 leading-snug">
                        كاش عند الاستلام · إنستاباي · فودافون كاش
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3 border border-white/10">
                    <div className="w-9 h-9 rounded-lg bg-white/15 text-white flex items-center justify-center flex-shrink-0">
                      <RefreshCw className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <div className="caption-3 text-white">مزامنة فورية مع كاشير رفيق</div>
                      <div className="caption-5 text-white/75 leading-snug">
                        الأسعار والكميات متطابقة تماماً مع مخزن المحل
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Compact Store Info Strip (Desktop & Tablet only; mobile keeps Footer + BottomNav to surface products above fold) */}
      {hasContactInfo && (
        <div className="hidden sm:flex bg-store-card rounded-2xl border border-store-line px-4 py-3 flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap min-w-0">
            {store.address?.trim() && (
              <div className="flex items-center gap-2 caption-2 text-store-text truncate">
                <MapPin className="w-4 h-4 text-store-primary flex-shrink-0" strokeWidth={1.75} />
                <span className="truncate">{store.address.replace(/\s*[•]\s*/g, ' · ')}</span>
              </div>
            )}
          </div>

          {(store.phone?.trim() || store.whatsapp?.trim()) && (
            <div className="flex items-center gap-2 flex-shrink-0">
              {store.phone?.trim() && (
                <a
                  href={`tel:${store.phone}`}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-store-card-subtle hover:bg-store-primary-light/60 text-store-text px-3 py-2 rounded-xl button-xsm border border-store-line btn-spring"
                  title="اتصال هاتفي بالمحل"
                >
                  <Phone className="w-3.5 h-3.5 text-store-primary" strokeWidth={1.75} />
                  <span dir="ltr">{store.phone}</span>
                </a>
              )}

              {store.whatsapp?.trim() && (
                <a
                  href={buildWhatsAppUrl(store.whatsapp)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-store-secondary hover:bg-store-secondary-hover text-store-secondary-contrast px-3 py-2 rounded-xl button-xsm btn-spring"
                  title="مراسلة المحل على الواتساب"
                >
                  <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>مراسلة واتساب</span>
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
