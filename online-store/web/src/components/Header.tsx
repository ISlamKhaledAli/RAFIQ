import React, { useEffect, useRef, useState } from 'react';
import type { Store } from '../types';
import { ShoppingBag, Search, X, Clock, MapPin, Shield, ChevronDown, Megaphone, BadgeCheck, Moon, Sun } from 'lucide-react';

interface Props {
  store: Store;
  showAnnouncementBar?: boolean;
  announcementText?: string | null;
  cartCount: number;
  cartTotalPiasters?: number;
  searchQuery: string;
  selectedDeliveryZone: string;
  isDarkMode?: boolean;
  showDarkModeToggle?: boolean;
  onToggleDarkMode?: () => void;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
  onOpenTracker: () => void;
  onOpenDashboard: () => void;
  onSelectZoneClick?: () => void;
  onOpenSearchModal?: () => void;
}

export const Header: React.FC<Props> = ({
  store,
  showAnnouncementBar = true,
  announcementText,
  cartCount,
  cartTotalPiasters = 0,
  searchQuery,
  selectedDeliveryZone,
  isDarkMode = false,
  showDarkModeToggle = false,
  onToggleDarkMode,
  onSearchChange,
  onOpenCart,
  onOpenTracker,
  onOpenDashboard,
  onSelectZoneClick,
  onOpenSearchModal,
}) => {
  const activeAnnouncement =
    announcementText !== undefined && announcementText !== null && announcementText.trim() !== ''
      ? announcementText
      : store.welcome_message;

  const cleanAnnouncement = activeAnnouncement ? activeAnnouncement.replace(/\s+[—-]\s+/g, ' · ') : null;
  const cartTotalPounds = (cartTotalPiasters / 100).toFixed(2);
  const [badgePop, setBadgePop] = useState<'a' | 'b'>('a');
  const prevCartCountRef = useRef(cartCount);
  const stickyHeaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stickyHeaderRef.current;
    if (!el || typeof document === 'undefined') return;
    const syncHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--store-mobile-header-h', `${h}px`);
      }
    };
    syncHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (cartCount > 0 && cartCount !== prevCartCountRef.current) {
      setBadgePop(prev => (prev === 'a' ? 'b' : 'a'));
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  return (
    <>
      {/* Top Announcement Bar (flat surface, zero gradient) */}
      {showAnnouncementBar && cleanAnnouncement && (
        <div className="bg-store-primary text-store-primary-contrast caption-4 py-1.5 px-3 sm:px-4 text-center flex items-center justify-center gap-2 overflow-hidden">
          <Megaphone className="w-3.5 h-3.5 text-store-accent flex-shrink-0" strokeWidth={1.75} />
          <span className="truncate">{cleanAnnouncement}</span>
        </div>
      )}

      {/* Floating-feel Translucent Sticky Navigation Bar */}
      <div ref={stickyHeaderRef} className="sticky top-0 sm:top-3 z-30 sm:px-6 lg:px-8 sm:max-w-7xl sm:mx-auto w-full pointer-events-none">
        <header className="pointer-events-auto glass-header border-b sm:border border-store-line sm:rounded-2xl shadow-sm">
          <div className="max-w-7xl mx-auto px-3 sm:px-5">
            <div className="flex items-center justify-between h-14 sm:h-16 gap-3">
              {/* Store Brand Identity & Delivery Zone */}
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white flex items-center justify-center overflow-hidden p-1.5 border border-store-line">
                    <img
                      src={store.logo_url || '/rafiq_logo.png'}
                      alt={store.name}
                      onError={e => {
                        (e.currentTarget as HTMLImageElement).src = '/rafiq_logo.png';
                      }}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 inline-flex rounded-full h-3 w-3 border-2 border-store-card ${
                      store.is_paused === 1 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    title={store.is_paused === 1 ? 'مغلق مؤقتاً' : 'مفتوح للطلب الآن'}
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="title-4 sm:title-3 font-bold text-store-text truncate leading-tight">
                      {store.name}
                    </span>
                    {store.slug === 'rafiq' && (
                      <BadgeCheck
                        className="w-4 h-4 text-store-secondary flex-shrink-0"
                        strokeWidth={1.75}
                        aria-label="متجر رسمي معتمد"
                      />
                    )}
                    {store.is_paused === 1 && (
                      <span className="caption-3 bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md flex-shrink-0">
                        مغلق
                      </span>
                    )}
                  </div>

                  {/* Delivery Zone Trigger */}
                  <button
                    type="button"
                    onClick={onSelectZoneClick || onOpenCart}
                    className="flex items-center gap-1 caption-5 text-store-muted hover:text-store-primary transition-colors duration-300 ease-rafiq text-right truncate group"
                  >
                    <MapPin className="w-3 h-3 text-store-primary flex-shrink-0" strokeWidth={1.75} />
                    <span className="truncate">
                      التوصيل إلى:{' '}
                      <strong className="text-store-text font-semibold">
                        {selectedDeliveryZone || 'اختر منطقتك'}
                      </strong>
                    </span>
                    <ChevronDown className="w-3 h-3 text-store-muted flex-shrink-0" strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              {/* Desktop Search Center */}
              <div className="hidden lg:flex flex-1 max-w-md mx-4">
                <div
                  onClick={onOpenSearchModal}
                  className={`relative w-full ${onOpenSearchModal ? 'cursor-pointer' : ''}`}
                >
                  <input
                    id="header-search-desktop"
                    name="search"
                    type="text"
                    readOnly={Boolean(onOpenSearchModal)}
                    placeholder="ابحث عن الأصناف أو الباركود..."
                    value={searchQuery}
                    onChange={e => onSearchChange(e.target.value)}
                    onClick={e => {
                      if (onOpenSearchModal) {
                        e.preventDefault();
                        onOpenSearchModal();
                      }
                    }}
                    className={`w-full pl-9 pr-10 py-2 rounded-xl border border-store-line bg-store-card-subtle text-sm text-store-text placeholder:text-store-muted focus:bg-store-card transition-colors duration-300 ease-rafiq ${
                      onOpenSearchModal ? 'cursor-pointer' : ''
                    }`}
                    aria-label="البحث عن المنتجات"
                  />
                  <Search
                    className="w-4 h-4 text-store-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.75}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        onSearchChange('');
                      }}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-store-muted hover:text-store-text rounded-lg hover:bg-store-primary-light/40 transition-colors duration-300 ease-rafiq"
                      aria-label="مسح البحث"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                {showDarkModeToggle && onToggleDarkMode && (
                  <button
                    type="button"
                    onClick={onToggleDarkMode}
                    title={isDarkMode ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
                    aria-label={isDarkMode ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
                    className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-store-card-subtle hover:bg-store-primary-light text-store-text hover:text-store-primary border border-store-line transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
                  >
                    {isDarkMode ? (
                      <Sun className="w-4 h-4 text-amber-400" strokeWidth={1.75} />
                    ) : (
                      <Moon className="w-4 h-4 text-store-primary" strokeWidth={1.75} />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenTracker}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 button-sm text-store-text hover:text-store-primary hover:bg-store-card-subtle btn-spring rounded-xl border border-store-line cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-store-primary" strokeWidth={1.75} />
                  <span>تتبع الطلب</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenDashboard}
                  title="لوحة تحكم وتخصيص المتجر"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-store-primary-light text-store-primary hover:bg-store-primary hover:text-store-primary-contrast button-xsm sm:button-sm btn-spring border border-store-primary/20 cursor-pointer"
                >
                  <Shield className="w-4 h-4" strokeWidth={1.75} />
                  <span>لوحة التاجر</span>
                </button>

                {/* Desktop Primary Cart CTA (flat surface, zero gradient) */}
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="hidden sm:inline-flex items-center gap-2.5 bg-store-primary hover:bg-store-primary-hover text-store-primary-contrast px-3 py-2 rounded-xl button-sm shadow-sm btn-spring whitespace-nowrap cursor-pointer"
                >
                  <span className="relative flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    {cartCount > 0 && (
                      <span
                        data-pop={badgePop}
                        className="absolute -top-2 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-store-accent text-store-accent-contrast text-xs font-bold flex items-center justify-center tabular-nums leading-none"
                      >
                        {cartCount > 99 ? '99+' : cartCount}
                      </span>
                    )}
                  </span>
                  <span>السلة</span>
                  {cartCount > 0 && (
                    <>
                      <span className="h-4 w-px bg-white/25" aria-hidden="true" />
                      <span
                        data-pop={badgePop}
                        className="text-sm font-semibold text-white tabular-nums whitespace-nowrap"
                      >
                        {cartTotalPounds} <span className="text-xs font-medium text-white/85">ج.م</span>
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Mobile Search Bar */}
            <div className="lg:hidden pb-2.5">
              <div
                onClick={onOpenSearchModal}
                className={`relative w-full ${onOpenSearchModal ? 'cursor-pointer' : ''}`}
              >
                <input
                  id="header-search-mobile"
                  name="search_mobile"
                  type="text"
                  readOnly={Boolean(onOpenSearchModal)}
                  placeholder="ابحث عن الأصناف أو الباركود..."
                  value={searchQuery}
                  onChange={e => onSearchChange(e.target.value)}
                  onClick={e => {
                    if (onOpenSearchModal) {
                      e.preventDefault();
                      onOpenSearchModal();
                    }
                  }}
                  className={`w-full pl-8 pr-9 py-2 rounded-xl border border-store-line bg-store-card-subtle text-sm text-store-text placeholder:text-store-muted focus:bg-store-card transition-colors duration-300 ease-rafiq ${
                    onOpenSearchModal ? 'cursor-pointer' : ''
                  }`}
                  aria-label="البحث عن المنتجات"
                />
                <Search
                  className="w-4 h-4 text-store-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      onSearchChange('');
                    }}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-store-muted hover:text-store-text rounded-lg hover:bg-store-primary-light/40"
                    aria-label="مسح البحث"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>
      </div>
    </>
  );
};
