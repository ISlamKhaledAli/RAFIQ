import React, { useState, useEffect, useRef } from 'react';
import { Flame, Zap, ShieldCheck, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Store } from '../types';
import type { StoreThemeCustom } from './ThemeInjector';

interface PromoSlide {
  id: string;
  tag: string;
  title: string;
  highlight: string;
  subtitle: string;
  ctaText: string;
  badgeIcon: React.ReactNode;
  surfaceClass: string;
  actionType: 'offers' | 'delivery' | 'guarantee';
  visible: boolean;
}

interface Props {
  store: Store;
  themeCustom?: StoreThemeCustom | null;
  onExploreOffers?: () => void;
  onExploreDelivery?: () => void;
  onExploreGuarantee?: () => void;
}

export const HeroPromoCarousel: React.FC<Props> = ({
  store,
  themeCustom,
  onExploreOffers,
  onExploreDelivery,
  onExploreGuarantee,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const allSlides: PromoSlide[] = [
    {
      id: 'offers',
      tag: themeCustom?.heroSlide1Tag || 'عروض وتخفيضات خاصة',
      title: themeCustom?.heroSlide1Title || 'تسوق أفضل منتجات',
      highlight: themeCustom?.heroSlide1Highlight || store.name || 'المتجر',
      subtitle:
        themeCustom?.heroSlide1Subtitle ||
        store.welcome_message ||
        'خصومات حصرية على تشكيلة واسعة من الأصناف واحتياجات المنزل اليومية.',
      ctaText: themeCustom?.heroSlide1Cta || 'استكشف التخفيضات',
      badgeIcon: <Flame className="w-4 h-4 text-store-accent" strokeWidth={1.75} />,
      surfaceClass: 'bg-store-primary',
      actionType: 'offers',
      visible: themeCustom?.showHeroSlide1 !== false,
    },
    {
      id: 'delivery',
      tag: themeCustom?.heroSlide2Tag || 'توصيل فوري لباب البيت',
      title: themeCustom?.heroSlide2Title || 'طلبك يوصلك أينما كنت',
      highlight: themeCustom?.heroSlide2Highlight || 'بسرعة وأمان تام',
      subtitle:
        themeCustom?.heroSlide2Subtitle ||
        'فريق دليفري محترف لتسليم طلبك طازجاً مع دعم الدفع عند الاستلام أو إلكترونياً بإنستاباي ومحافظ الكاش.',
      ctaText: themeCustom?.heroSlide2Cta || 'ابدأ طلبك الآن',
      badgeIcon: <Zap className="w-4 h-4 text-store-accent" strokeWidth={1.75} />,
      surfaceClass: 'bg-store-secondary',
      actionType: 'delivery',
      visible: themeCustom?.showHeroSlide2 !== false,
    },
    {
      id: 'guarantee',
      tag: themeCustom?.heroSlide3Tag || 'ضمان الأسعار والجودة',
      title: themeCustom?.heroSlide3Title || 'أسعار الكاشير الرسمية',
      highlight: themeCustom?.heroSlide3Highlight || 'بدون أي زيادات خفية',
      subtitle:
        themeCustom?.heroSlide3Subtitle ||
        'نظام رفيق يربط المتجر لحظياً بمخزن المحل لضمان توفر البضاعة ودقة الأسعار وجودة كل صنف.',
      ctaText: themeCustom?.heroSlide3Cta || 'تصفح كافة الأصناف',
      badgeIcon: <ShieldCheck className="w-4 h-4 text-store-accent" strokeWidth={1.75} />,
      surfaceClass: 'bg-store-footer-bg',
      actionType: 'guarantee',
      visible: themeCustom?.showHeroSlide3 !== false,
    },
  ];

  const slides = allSlides.filter(s => s.visible);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  if (slides.length === 0) {
    return null;
  }

  const activeSlideIndex = currentSlide % slides.length;
  const slide = slides[activeSlideIndex];

  const handleNext = () => {
    setCurrentSlide(prev => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || slides.length <= 1) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handlePrev();
      } else {
        handleNext();
      }
    }
    touchStartXRef.current = null;
  };

  const handleAction = (type: 'offers' | 'delivery' | 'guarantee') => {
    if (type === 'offers' && onExploreOffers) onExploreOffers();
    else if (type === 'delivery' && onExploreDelivery) onExploreDelivery();
    else if (type === 'guarantee' && onExploreGuarantee) onExploreGuarantee();
    else if (onExploreOffers) onExploreOffers();
  };

  return (
    <section
      aria-label="العروض الترويجية"
      className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mt-3 mb-4 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className={`relative rounded-3xl overflow-hidden border border-white/15 transition-colors duration-500 ease-rafiq min-h-[190px] sm:min-h-[220px] flex items-center ${slide.surfaceClass} ${
          slide.actionType === 'delivery'
            ? 'text-store-secondary-contrast'
            : slide.actionType === 'guarantee'
            ? 'text-store-footer-text'
            : 'text-store-primary-contrast'
        }`}
      >
        {/* Subtle Architectural Dot Pattern (no blur orbs or gradients) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.45) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Slide Content */}
        <div className="relative z-10 p-5 sm:p-8 w-full flex flex-col justify-between gap-4">
          <div className="max-w-[680px] space-y-2 text-right">
            {/* Tag Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 caption-3 text-store-accent">
              {slide.badgeIcon}
              <span>{slide.tag}</span>
            </div>

            {/* Heading with B5 text gradient */}
            <h2 className="text-xl sm:text-3xl font-semibold leading-tight tracking-tight bg-gradient-to-l from-white to-[#CBD9D4] bg-clip-text text-transparent">
              {slide.title}{' '}
              <span className="text-store-accent">
                {slide.highlight}
              </span>
            </h2>

            {/* Subtitle */}
            <p className="body-5 sm:body-3 text-white/85 line-clamp-2 max-w-[680px] leading-relaxed">
              {slide.subtitle}
            </p>
          </div>

          {/* Action Row & Navigation Controls */}
          <div className="pt-1 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => handleAction(slide.actionType)}
              className="inline-flex items-center gap-2 bg-white text-[#0F172A] hover:bg-store-accent hover:text-store-accent-contrast px-4 py-2 rounded-xl button-sm sm:button-md btn-spring cursor-pointer"
            >
              <span>{slide.ctaText}</span>
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>

            {slides.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="hidden sm:flex w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 items-center justify-center text-white transition-colors duration-300 ease-rafiq cursor-pointer"
                  title="السابق"
                  aria-label="الشريحة السابقة"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                </button>

                <div className="flex items-center gap-1.5 px-1">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setCurrentSlide(idx)}
                      className={`h-2 rounded-full transition-all duration-300 ease-rafiq cursor-pointer ${
                        idx === activeSlideIndex
                          ? 'w-6 bg-white'
                          : 'w-2 bg-white/40 hover:bg-white/70'
                      }`}
                      aria-label={`الشريحة ${idx + 1}`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="hidden sm:flex w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 items-center justify-center text-white transition-colors duration-300 ease-rafiq cursor-pointer"
                  title="التالي"
                  aria-label="الشريحة التالية"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
