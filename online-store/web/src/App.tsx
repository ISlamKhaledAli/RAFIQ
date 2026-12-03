import React, { useState, useEffect, useMemo, useRef, useCallback, Suspense, lazy } from 'react';
import type { Store, Category, Product, CartItem } from './types';
import { apiClient, MOCK_STORE, MOCK_CATEGORIES, MOCK_PRODUCTS, StoreUnavailableError } from './api/client';
import {
  ThemeInjector,
  resolveThemePreset,
  resolveLayoutTemplate,
  type StoreThemeCustom,
} from './components/ThemeInjector';
import { applyDocumentBranding } from './utils/documentMeta';
import { buildWhatsAppUrl } from './utils/whatsapp';
import { Header } from './components/Header';
import { DesktopSidebar } from './components/DesktopSidebar';
import { CategoryPills } from './components/CategoryPills';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { FloatingCartBar } from './components/FloatingCartBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Toast } from './components/Toast';
import { RafiqBrandingCard } from './components/RafiqBrandingCard';
import { StoreStoriesBar } from './components/StoreStoriesBar';
import { HeroPromoCarousel } from './components/HeroPromoCarousel';
import { DesktopHero } from './components/DesktopHero';
import { TrustBadgesStrip } from './components/TrustBadgesStrip';
import { ProductGridSkeleton } from './components/ProductGridSkeleton';
import { StoreLoaderSplash } from './components/StoreLoaderSplash';
import { LandingLoaderSplash } from './components/landing/LandingLoaderSplash';
import { RevealSection } from './components/RevealSection';
import { TaglineRevealSection } from './components/TaglineRevealSection';
import { StoreFaqSection } from './components/StoreFaqSection';
import type { LegalDocType } from './components/LegalModal';
import { Flame, SearchX, MapPin, Clock, ShieldCheck, CheckCircle2, Loader2, Heart, Sliders } from 'lucide-react';

const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage }))
);
const CheckoutModal = lazy(() =>
  import('./components/CheckoutModal').then(m => ({ default: m.CheckoutModal }))
);
const OrderSuccessModal = lazy(() =>
  import('./components/OrderSuccessModal').then(m => ({ default: m.OrderSuccessModal }))
);
const OrderTrackerModal = lazy(() =>
  import('./components/OrderTrackerModal').then(m => ({ default: m.OrderTrackerModal }))
);
const InstantSearchModal = lazy(() =>
  import('./components/InstantSearchModal').then(m => ({ default: m.InstantSearchModal }))
);
const StoreNotFoundPage = lazy(() =>
  import('./components/StoreNotFoundPage').then(m => ({ default: m.StoreNotFoundPage }))
);
const LegalModal = lazy(() =>
  import('./components/LegalModal').then(m => ({ default: m.LegalModal }))
);
const LandingPage = lazy(() =>
  import('./pages/LandingPage').then(m => ({ default: m.LandingPage }))
);

const STOREFRONT_PAGE_SIZE = 48;

const VALID_SLUG_REGEX = /^[a-z0-9][a-z0-9-]{0,63}$/;

function getCartStorageKey(slug: string): string {
  return `rafiq_store_cart_v1:${slug || 'rafiq'}`;
}

function getDeliveryPrefsStorageKey(slug: string): string {
  return `rafiq_store_delivery_v1:${slug || 'rafiq'}`;
}

function readStoredCart(slug: string): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(getCartStorageKey(slug));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        Boolean(item.product) &&
        typeof item.product.id === 'string' &&
        typeof item.product.name === 'string' &&
        typeof item.product.price_piasters === 'number' &&
        Number.isFinite(item.product.price_piasters) &&
        typeof item.quantity === 'number' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

function readStoredDeliveryPrefs(slug: string): { method?: 'delivery' | 'pickup'; zone?: string } {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(getDeliveryPrefsStorageKey(slug));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return {
      method: parsed.method === 'pickup' || parsed.method === 'delivery' ? parsed.method : undefined,
      zone: typeof parsed.zone === 'string' ? parsed.zone : undefined,
    };
  } catch {
    return {};
  }
}

function safeDecodeSegment(seg: string): string {
  try {
    return decodeURIComponent(seg);
  } catch {
    return seg;
  }
}

const StorefrontApp: React.FC = () => {
  const { storeSlug, isDemoRoot, invalidRoute, rawPathname } = useMemo(() => {
    const rawPath = window.location.pathname || '/';
    const segments = rawPath
      .replace(/^\/+|\/+$/g, '')
      .split('/')
      .filter(Boolean);

    if (segments.length === 0) {
      return { storeSlug: 'rafiq', isDemoRoot: true, invalidRoute: false, rawPathname: rawPath };
    }

    const first = safeDecodeSegment(segments[0]).toLowerCase();
    if (segments.length === 1) {
      if (first === 'admin' || first === 'dashboard' || first === 'rafiq') {
        return { storeSlug: 'rafiq', isDemoRoot: true, invalidRoute: false, rawPathname: rawPath };
      }
      return {
        storeSlug: first,
        isDemoRoot: false,
        invalidRoute: !VALID_SLUG_REGEX.test(first),
        rawPathname: rawPath,
      };
    }

    if (segments.length === 2) {
      const second = safeDecodeSegment(segments[1]).toLowerCase();
      if (second === 'admin' || second === 'dashboard') {
        if (first === 'rafiq') {
          return { storeSlug: 'rafiq', isDemoRoot: true, invalidRoute: false, rawPathname: rawPath };
        }
        return {
          storeSlug: first,
          isDemoRoot: false,
          invalidRoute: !VALID_SLUG_REGEX.test(first),
          rawPathname: rawPath,
        };
      }
    }

    return {
      storeSlug: first,
      isDemoRoot: false,
      invalidRoute: true,
      rawPathname: rawPath,
    };
  }, []);

  const [storeUnavailable, setStoreUnavailable] = useState<{ status: number; message: string; code?: string } | null>(
    () =>
      invalidRoute
        ? {
            status: 404,
            message: 'الصفحة أو المتجر الذي تحاول الوصول إليه غير موجود. يرجى التأكد من صحة الرابط.',
            code: 'ROUTE_NOT_FOUND',
          }
        : null
  );
  const [isLoadingStore, setIsLoadingStore] = useState<boolean>(() => !isDemoRoot && !invalidRoute);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const [store, setStore] = useState<Store>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('rafiq_active_theme_preset_v2') : null;
    let savedCustom: StoreThemeCustom | null = null;
    try {
      const rawCustom = typeof window !== 'undefined' ? localStorage.getItem('rafiq_active_theme_custom_v2') : null;
      if (rawCustom) savedCustom = JSON.parse(rawCustom);
    } catch {}
    return {
      ...MOCK_STORE,
      ...(saved ? { theme_preset: saved } : {}),
      ...(savedCustom ? { theme_custom: savedCustom } : {}),
    };
  });
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [productsPage, setProductsPage] = useState<number>(1);
  const [productsTotal, setProductsTotal] = useState<number>(MOCK_PRODUCTS.length);
  const [productsTotalPages, setProductsTotalPages] = useState<number>(1);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(false);
  const [isLoadingMoreProducts, setIsLoadingMoreProducts] = useState<boolean>(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState<string>('');
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 250);
    return () => window.clearTimeout(t);
  }, [searchQuery]);
  const [themePreset, setThemePreset] = useState<string>(() => {
    return (
      (typeof window !== 'undefined' && localStorage.getItem('rafiq_active_theme_preset_v2')) ||
      MOCK_STORE.theme_preset ||
      'rafiq-official'
    );
  });

  const handleThemeChange = (newPreset: string) => {
    setThemePreset(newPreset);
    setStore(prev => ({ ...prev, theme_preset: newPreset }));
    try {
      if (isDemoRoot) {
        localStorage.setItem('rafiq_active_theme_preset_v2', newPreset);
      }
    } catch {}
  };

  const handleThemeCustomChange = (newCustom: StoreThemeCustom) => {
    setStore(prev => ({ ...prev, theme_custom: newCustom }));
    try {
      if (isDemoRoot) {
        localStorage.setItem('rafiq_active_theme_custom_v2', JSON.stringify(newCustom));
      }
    } catch {}
  };

  const activeLayoutTemplate = useMemo(
    () => resolveLayoutTemplate(store.theme_custom as StoreThemeCustom | null),
    [store.theme_custom]
  );

  const themeCustom = useMemo(
    () => (store.theme_custom as StoreThemeCustom | null) || {},
    [store.theme_custom]
  );
  const showStoriesBar = themeCustom.showStoriesBar !== false;
  const showPromoHero = themeCustom.showPromoHero !== false;
  const showTrustBadges = themeCustom.showTrustBadges !== false;
  const showFreeShippingBar = themeCustom.showFreeShippingBar !== false;
  const freeShippingThresholdPiasters = (Number(themeCustom.freeShippingThresholdEgp) || 250) * 100;
  const showCartCrossSell = themeCustom.showCartCrossSell !== false;
  const showWhatsAppQuickOrder = themeCustom.showWhatsAppQuickOrder !== false;
  const showWishlist = themeCustom.showWishlist !== false;
  const showSavingsBadge = themeCustom.showSavingsBadge !== false;
  const showLowStockBadge = themeCustom.showLowStockBadge !== false;
  const allowCustomerDarkMode = themeCustom.allowCustomerDarkMode !== false;

  const [adminDarkMode, setAdminDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('rafiq_admin_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleAdminDarkMode = useCallback(() => {
    setAdminDarkMode(prev => {
      const next = !prev;
      try {
        window.localStorage.setItem('rafiq_admin_dark_mode', String(next));
      } catch {}
      return next;
    });
  }, []);

  const [storeDarkMode, setStoreDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(`rafiq_store_dark_pref:${storeSlug || 'rafiq'}`) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      setStoreDarkMode(
        window.localStorage.getItem(`rafiq_store_dark_pref:${storeSlug || 'rafiq'}`) === 'true'
      );
    } catch {}
  }, [storeSlug]);

  const handleToggleStoreDarkMode = useCallback(() => {
    setStoreDarkMode(prev => {
      const next = !prev;
      try {
        window.localStorage.setItem(`rafiq_store_dark_pref:${storeSlug || 'rafiq'}`, String(next));
      } catch {}
      return next;
    });
  }, [storeSlug]);

  const baseThemePresetObj = useMemo(
    () => resolveThemePreset(themePreset || store.theme_preset),
    [themePreset, store.theme_preset]
  );
  const effectiveForceDark = !baseThemePresetObj.isDark && allowCustomerDarkMode && storeDarkMode;
  const showHeaderDarkToggle = !baseThemePresetObj.isDark && allowCustomerDarkMode;

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      if (c.id !== 'all' && c.id !== 'cat-1') {
        map.set(c.id, c.name);
      }
    }
    return map;
  }, [categories]);

  const deepLinkHandledRef = useRef(false);
  useEffect(() => {
    if (deepLinkHandledRef.current || products.length === 0 || isLoadingStore) return;
    try {
      const targetId = new URLSearchParams(window.location.search).get('product');
      if (targetId) {
        const matched = products.find(p => p.id === targetId);
        if (matched) {
          setSelectedProduct(matched);
          deepLinkHandledRef.current = true;
        }
      }
    } catch {}
  }, [products, isLoadingStore]);

  const handleCloseProductModal = () => {
    setSelectedProduct(null);
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('product')) {
        url.searchParams.delete('product');
        window.history.replaceState({}, '', url.toString());
      }
    } catch {}
  };

  const productsGridClass =
    activeLayoutTemplate === 'compact'
      ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3.5'
      : activeLayoutTemplate === 'boutique'
      ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-7'
      : activeLayoutTemplate === 'food'
      ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-3.5 sm:gap-5'
      : activeLayoutTemplate === 'pharmacy'
      ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4'
      : 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-5';

  // Mobile quick filters toggle (keeps sticky mobile category bar compact!)
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Desktop quick filters
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);

  // Full-page view routing: 'store' | 'admin'
  const [currentView, setCurrentView] = useState<'store' | 'admin'>(() => {
    try {
      const search = new URLSearchParams(window.location.search);
      const path = window.location.pathname.toLowerCase();
      if (
        search.get('admin') === '1' ||
        search.get('view') === 'admin' ||
        path.endsWith('/admin') ||
        path.endsWith('/dashboard')
      ) {
        return 'admin';
      }
    } catch {}
    return 'store';
  });

  // Calm Branded Loading Splash Lifecycle (Storefront + Admin boot & first Admin entry; 1200ms dwell)
  const hasEnteredAdminRef = useRef(currentView === 'admin');
  const [splashRunKey, setSplashRunKey] = useState(0);
  const [minSplashDone, setMinSplashDone] = useState<boolean>(() => invalidRoute);
  const [splashMounted, setSplashMounted] = useState<boolean>(() => !invalidRoute);
  const [splashExiting, setSplashExiting] = useState<boolean>(false);

  useEffect(() => {
    if (invalidRoute) {
      setMinSplashDone(true);
      setSplashMounted(false);
      setSplashExiting(false);
      return;
    }
    setMinSplashDone(false);
    setSplashMounted(true);
    setSplashExiting(false);
    const holdDuration = splashRunKey > 0 ? 1000 : 1200;
    const minHoldTimer = window.setTimeout(() => {
      setMinSplashDone(true);
    }, holdDuration);
    return () => window.clearTimeout(minHoldTimer);
  }, [storeSlug, reloadNonce, invalidRoute, splashRunKey]);

  // Preload AdminDashboardPage chunk cleanly during the calm splash when on Admin view
  useEffect(() => {
    if (currentView === 'admin') {
      void import('./pages/AdminDashboardPage');
    }
  }, [currentView]);

  const isSplashBlocking = splashMounted && (isLoadingStore || !minSplashDone);

  useEffect(() => {
    if (!splashMounted || isSplashBlocking) return;
    setSplashExiting(true);
    const exitTimer = window.setTimeout(() => {
      setSplashMounted(false);
    }, 380);
    return () => window.clearTimeout(exitTimer);
  }, [splashMounted, isSplashBlocking]);

  // Scope Rafiq Desktop Admin Dark Mode attribute cleanly to admin portal only
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (currentView === 'admin' && !storeUnavailable && adminDarkMode) {
      root.dataset.adminDark = 'true';
    } else {
      delete root.dataset.adminDark;
    }
    return () => {
      delete root.dataset.adminDark;
    };
  }, [currentView, storeUnavailable, adminDarkMode]);

  const navigateToView = (view: 'store' | 'admin', defaultTab?: string) => {
    if (view === 'admin' && !hasEnteredAdminRef.current) {
      hasEnteredAdminRef.current = true;
      setSplashRunKey(k => k + 1);
    }
    setCurrentView(view);
    try {
      const url = new URL(window.location.href);
      if (view === 'admin') {
        url.searchParams.set('admin', '1');
        if (defaultTab) {
          url.searchParams.set('tab', defaultTab);
        }
        window.history.pushState({}, '', url.toString());
      } else {
        url.searchParams.delete('admin');
        url.searchParams.delete('view');
        url.searchParams.delete('tab');
        const cleanedPath = url.pathname.replace(/\/(admin|dashboard)\/?$/i, '') || '/';
        window.history.pushState({}, '', cleanedPath + (url.search ? url.search : ''));
      }
    } catch {}
  };

  useEffect(() => {
    const handlePopState = () => {
      try {
        const search = new URLSearchParams(window.location.search);
        const path = window.location.pathname.toLowerCase();
        if (
          search.get('admin') === '1' ||
          search.get('view') === 'admin' ||
          path.endsWith('/admin') ||
          path.endsWith('/dashboard')
        ) {
          setCurrentView('admin');
        } else {
          setCurrentView('store');
        }
      } catch {}
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Cart & Modals (persisted per store slug across page refreshes)
  const [cartItems, setCartItems] = useState<CartItem[]>(() => readStoredCart(storeSlug));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);

  // Toast Notification
  const [toast, setToast] = useState<{ visible: boolean; message: string; key: number }>({
    visible: false,
    message: '',
    key: 0,
  });

  // Orders State
  const [lastOrderNumber, setLastOrderNumber] = useState<number>(101);
  const [lastOrderTotal, setLastOrderTotal] = useState<number>(0);
  const [lastOrderPaymentMethod, setLastOrderPaymentMethod] = useState<string>('cash');
  const [lastOrderReceipt, setLastOrderReceipt] = useState<string | null>(null);

  // Delivery (persisted per store slug)
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>(
    () => readStoredDeliveryPrefs(storeSlug).method || 'delivery'
  );
  const [selectedDeliveryZone, setSelectedDeliveryZone] = useState<string>(
    () =>
      readStoredDeliveryPrefs(storeSlug).zone ||
      (isDemoRoot ? MOCK_STORE.delivery_zones?.[0]?.name || '' : '')
  );

  // Persist cart to localStorage on every update
  useEffect(() => {
    if (typeof window === 'undefined' || invalidRoute) return;
    try {
      const key = getCartStorageKey(storeSlug);
      if (cartItems.length === 0) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(cartItems));
      }
    } catch {}
  }, [cartItems, storeSlug, invalidRoute]);

  // Persist delivery method & zone per store
  useEffect(() => {
    if (typeof window === 'undefined' || invalidRoute) return;
    try {
      window.localStorage.setItem(
        getDeliveryPrefsStorageKey(storeSlug),
        JSON.stringify({ method: deliveryMethod, zone: selectedDeliveryZone })
      );
    } catch {}
  }, [deliveryMethod, selectedDeliveryZone, storeSlug, invalidRoute]);

  // Reload isolated cart if storeSlug changes
  const prevSlugRef = useRef(storeSlug);
  useEffect(() => {
    if (prevSlugRef.current !== storeSlug) {
      prevSlugRef.current = storeSlug;
      setCartItems(readStoredCart(storeSlug));
      const prefs = readStoredDeliveryPrefs(storeSlug);
      setDeliveryMethod(prefs.method || 'delivery');
      setSelectedDeliveryZone(prefs.zone || '');
    }
  }, [storeSlug]);

  // Active bottom nav tab
  const [mobileTab, setMobileTab] = useState<'home' | 'categories'>('home');

  // Customer Wishlist State (persisted per store slug)
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(() => {
    if (typeof window === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem(`rafiq_store_wishlist_v1:${storeSlug || 'rafiq'}`);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  });

  const toggleWishlist = (productId: string) => {
    setWishlistIds(prev => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
        setToast(t => ({
          visible: true,
          message: 'تمت إزالة الصنف من المفضلة',
          key: t.key + 1,
        }));
      } else {
        next.add(productId);
        setToast(t => ({
          visible: true,
          message: 'تمت إضافة الصنف إلى المفضلة',
          key: t.key + 1,
        }));
      }
      try {
        localStorage.setItem(
          `rafiq_store_wishlist_v1:${storeSlug || 'rafiq'}`,
          JSON.stringify(Array.from(next))
        );
      } catch {}
      return next;
    });
  };

  // Active Story Filter State
  const [activeStoryFilter, setActiveStoryFilter] = useState<string | null>(null);

  const handleSelectStory = (storyId: string) => {
    setActiveStoryFilter(storyId);
    if (storyId === 'deals') {
      setSelectedCategoryId('all');
      setFeaturedOnly(true);
      setInStockOnly(false);
      setSearchQuery('');
    } else if (storyId === 'best_sellers') {
      setSelectedCategoryId('all');
      setFeaturedOnly(true);
      setInStockOnly(false);
      setSearchQuery('');
    } else if (storyId === 'new_arrivals') {
      setSelectedCategoryId('all');
      setFeaturedOnly(false);
      setInStockOnly(true);
      setSearchQuery('');
    } else if (storyId === 'free_delivery') {
      setIsCartOpen(true);
    } else if (storyId === 'combos') {
      setSelectedCategoryId('all');
      setSearchQuery('');
    } else {
      setSelectedCategoryId('all');
      setFeaturedOnly(false);
      setInStockOnly(false);
      setSearchQuery('');
    }
  };

  const categoriesSectionRef = useRef<HTMLDivElement>(null);

  // Load Data
  useEffect(() => {
    if (invalidRoute) {
      setIsLoadingStore(false);
      return;
    }
    let cancelled = false;
    async function loadData() {
      try {
        if (!isDemoRoot) setIsLoadingStore(true);
        setStoreUnavailable(null);
        const storeData = await apiClient.getStore(storeSlug, isDemoRoot);
        if (cancelled) return;
        const saved = isDemoRoot && typeof window !== 'undefined' ? localStorage.getItem('rafiq_active_theme_preset_v2') : null;
        let savedCustom: StoreThemeCustom | null = null;
        if (isDemoRoot && typeof window !== 'undefined') {
          try {
            const rawC = localStorage.getItem('rafiq_active_theme_custom_v2');
            if (rawC) savedCustom = JSON.parse(rawC);
          } catch {}
        }
        const effectiveTheme = saved || storeData.theme_preset || 'rafiq-official';
        const mergedStore = {
          ...storeData,
          theme_preset: effectiveTheme,
          theme_custom: savedCustom || storeData.theme_custom || null,
        };
        setStore(mergedStore);
        setThemePreset(effectiveTheme);
        if (mergedStore.delivery_zones && mergedStore.delivery_zones.length > 0) {
          setSelectedDeliveryZone(prev =>
            mergedStore.delivery_zones!.some(z => z.name === prev)
              ? prev
              : mergedStore.delivery_zones![0].name
          );
        } else {
          setSelectedDeliveryZone('');
        }

        const [cats, firstPage] = await Promise.all([
          apiClient.getCategories(storeSlug, isDemoRoot),
          apiClient.getProductsPage(
            storeSlug,
            { page: 1, limit: STOREFRONT_PAGE_SIZE },
            isDemoRoot
          ),
        ]);
        if (cancelled) return;
        setCategories(cats);
        setProducts(firstPage.products);
        setProductsPage(1);
        setProductsTotal(firstPage.pagination.total);
        setProductsTotalPages(firstPage.pagination.totalPages);

        // Refresh prices/stock for any restored cart items present in the first page (server validates full cart on checkout)
        if (firstPage.products.length > 0) {
          const liveById = new Map(firstPage.products.map(p => [p.id, p]));
          setCartItems(prev => {
            if (prev.length === 0) return prev;
            const reconciled: CartItem[] = [];
            for (const item of prev) {
              const live = liveById.get(item.product.id);
              if (live) {
                if (!live.in_stock || live.stock_quantity <= 0) continue;
                reconciled.push({ product: live, quantity: item.quantity });
              } else {
                reconciled.push(item);
              }
            }
            return reconciled;
          });
        }
      } catch (e) {
        if (cancelled) return;
        if (e instanceof StoreUnavailableError) {
          setStoreUnavailable({ status: e.status, message: e.message, code: e.code });
          return;
        }
        console.error('Failed to load store data:', e);
      } finally {
        if (!cancelled) setIsLoadingStore(false);
      }
    }
    loadData();
    return () => {
      cancelled = true;
    };
  }, [storeSlug, isDemoRoot, invalidRoute, reloadNonce]);

  // Server-side filtered query whenever category, featured toggle, or debounced search changes
  const isInitialFilterMountRef = useRef(true);
  useEffect(() => {
    if (invalidRoute || storeUnavailable) return;
    if (isInitialFilterMountRef.current) {
      isInitialFilterMountRef.current = false;
      return;
    }
    let cancelled = false;
    async function fetchFilteredFirstPage() {
      setIsLoadingProducts(true);
      try {
        const res = await apiClient.getProductsPage(
          storeSlug,
          {
            categoryId: selectedCategoryId,
            search: debouncedSearchQuery,
            featured: featuredOnly,
            page: 1,
            limit: STOREFRONT_PAGE_SIZE,
          },
          isDemoRoot
        );
        if (cancelled) return;
        setProducts(res.products);
        setProductsPage(1);
        setProductsTotal(res.pagination.total);
        setProductsTotalPages(res.pagination.totalPages);
      } catch {
        // Keep previous products on transient network hiccup
      } finally {
        if (!cancelled) setIsLoadingProducts(false);
      }
    }
    void fetchFilteredFirstPage();
    return () => {
      cancelled = true;
    };
  }, [storeSlug, isDemoRoot, invalidRoute, storeUnavailable, selectedCategoryId, featuredOnly, debouncedSearchQuery]);

  const handleLoadMoreProducts = useCallback(async () => {
    if (isLoadingMoreProducts || isLoadingProducts || productsPage >= productsTotalPages) return;
    const nextPage = productsPage + 1;
    setIsLoadingMoreProducts(true);
    try {
      const res = await apiClient.getProductsPage(
        storeSlug,
        {
          categoryId: selectedCategoryId,
          search: debouncedSearchQuery,
          featured: featuredOnly,
          page: nextPage,
          limit: STOREFRONT_PAGE_SIZE,
        },
        isDemoRoot
      );
      setProducts(prev => {
        const seen = new Set(prev.map(p => p.id));
        const merged = [...prev];
        for (const p of res.products) {
          if (!seen.has(p.id)) {
            seen.add(p.id);
            merged.push(p);
          }
        }
        return merged;
      });
      setProductsPage(nextPage);
      setProductsTotal(res.pagination.total);
      setProductsTotalPages(res.pagination.totalPages);
    } finally {
      setIsLoadingMoreProducts(false);
    }
  }, [
    isLoadingMoreProducts,
    isLoadingProducts,
    productsPage,
    productsTotalPages,
    storeSlug,
    selectedCategoryId,
    debouncedSearchQuery,
    featuredOnly,
    isDemoRoot,
  ]);

  // Smooth infinite scroll: automatically loads next 48 products when shopper approaches bottom
  useEffect(() => {
    const el = loadMoreSentinelRef.current;
    if (!el || currentView !== 'store' || productsPage >= productsTotalPages) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          void handleLoadMoreProducts();
        }
      },
      { rootMargin: '320px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [currentView, productsPage, productsTotalPages, handleLoadMoreProducts]);

  // Dynamic Page Title, Favicon & Theme Color per Store / Slug / View
  useEffect(() => {
    if (storeUnavailable) {
      const title =
        storeUnavailable.status === 403
          ? 'المتجر غير متاح حالياً | رفيق للمتاجر الإلكترونية'
          : storeUnavailable.status === 0 || storeUnavailable.status >= 500
          ? 'تعذر الاتصال | رفيق للمتاجر الإلكترونية'
          : 'المتجر غير موجود (404) | رفيق للمتاجر الإلكترونية';
      applyDocumentBranding({
        title,
        description: storeUnavailable.message,
        faviconHref: '/app_icon_512.png',
        appleTouchIconHref: '/app_icon_512.png',
        themeColor: '#004D3F',
      });
      return;
    }

    if (!isLoadingStore && store?.name) {
      const themeCfg = resolveThemePreset(themePreset || store.theme_preset || 'rafiq-official');
      const isOfficialDemo = store.slug === 'rafiq';
      const cleanName = (store.name || '').trim();
      const displayStoreName = isOfficialDemo
        ? (cleanName && cleanName.toLowerCase() !== 'test' ? cleanName : 'متجر رفيق الرسمي')
        : (cleanName || store.slug || 'متجر رفيق');

      const title =
        currentView === 'admin'
          ? `لوحة تحكم ${displayStoreName} | رفيق`
          : isOfficialDemo
          ? `${displayStoreName} | تسوق أونلاين`
          : `${displayStoreName} | اطلب أونلاين`;

      const faviconHref =
        store.logo_url && store.logo_url.trim().length > 0
          ? store.logo_url.trim()
          : '/rafiq_logo.png';

      const appleTouchIconHref =
        store.logo_url && store.logo_url.trim().length > 0
          ? store.logo_url.trim()
          : '/rafiq_logo.png';

      applyDocumentBranding({
        title,
        description:
          store.welcome_message ||
          `تسوق الآن من ${store.name}${store.address ? ` — ${store.address}` : ''} واطلب أونلاين بأسعار المحل الرسمية.`,
        faviconHref,
        appleTouchIconHref,
        themeColor: themeCfg.primary,
      });
    }
  }, [storeUnavailable, isLoadingStore, store, themePreset, currentView]);

  // Cart operations with Toast feedback
  const handleAddToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        return prev.map(i =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });

    // Compact micro-pill toast feedback
    setToast(prev => ({
      visible: true,
      message: `تمت إضافة "${product.name}" للسلة`,
      key: prev.key + 1,
    }));
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.product.id === productId);
      if (existing && existing.quantity > 1) {
        return prev.map(i =>
          i.product.id === productId ? { ...i, quantity: i.quantity - 1 } : i
        );
      }
      return prev.filter(i => i.product.id !== productId);
    });
  };

  const handleClearItem = (productId: string) => {
    setCartItems(prev => prev.filter(i => i.product.id !== productId));
  };

  const cartCount = useMemo(() => {
    return cartItems.reduce((acc, i) => acc + i.quantity, 0);
  }, [cartItems]);

  const cartTotalPiasters = useMemo(() => {
    return cartItems.reduce((acc, i) => acc + i.product.price_piasters * i.quantity, 0);
  }, [cartItems]);

  const hiddenCategoryIds = useMemo(() => {
    const set = new Set<string>();
    for (const c of categories) {
      if (c.is_online === 0) set.add(c.id);
    }
    return set;
  }, [categories]);

  // Storefront-visible products (strictly exclude manually hidden items, out-of-stock, and hidden categories)
  const storefrontProducts = useMemo(() => {
    return products.filter(p => {
      if (p.is_online === 0) return false;
      if (p.stock_quantity <= 0) return false;
      if (p.category_id && hiddenCategoryIds.has(p.category_id)) return false;
      return true;
    });
  }, [products, hiddenCategoryIds]);

  // Storefront-visible categories (server already excludes disabled & empty categories via SQL INNER JOIN)
  const storefrontCategories = useMemo(() => {
    const allEntry = categories.find(c => c.id === 'all' || c.id === 'cat-1') || {
      id: 'all',
      name: 'الكل',
      parent_id: null,
      image_url: null,
      sort_order: 0,
    };
    const visibleReal = categories.filter(
      c => c.id !== 'all' && c.id !== 'cat-1' && c.is_online !== 0
    );
    return [allEntry, ...visibleReal];
  }, [categories]);

  // Reset selected category to 'all' if it was just hidden in Admin
  useEffect(() => {
    if (
      selectedCategoryId &&
      selectedCategoryId !== 'all' &&
      selectedCategoryId !== 'cat-1' &&
      !storefrontCategories.some(c => c.id === selectedCategoryId)
    ) {
      setSelectedCategoryId('all');
    }
  }, [selectedCategoryId, storefrontCategories]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    let list = [...storefrontProducts];

    if (selectedCategoryId && selectedCategoryId !== 'cat-1' && selectedCategoryId !== 'all') {
      list = list.filter(p => p.category_id === selectedCategoryId);
    }

    if (featuredOnly) {
      list = list.filter(p => p.is_featured === 1);
    }

    if (inStockOnly) {
      list = list.filter(p => p.in_stock && p.stock_quantity > 0);
    }

    if (wishlistOnly) {
      list = list.filter(p => wishlistIds.has(p.id));
    }

    if (activeStoryFilter === 'combos') {
      const comboKeywords = ['توفير', 'عائلي', 'حزمة', 'عرض', 'كرتونة', 'بكج', 'باقة', 'مجموعة'];
      const matched = list.filter(p =>
        comboKeywords.some(kw => p.name.includes(kw) || (p.description && p.description.includes(kw))) ||
        (p.compare_price && p.compare_price > p.price_piasters)
      );
      if (matched.length > 0) {
        list = matched;
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        p => p.name.toLowerCase().includes(q) || (p.barcode && p.barcode.includes(q))
      );
    }

    return list;
  }, [storefrontProducts, selectedCategoryId, featuredOnly, inStockOnly, wishlistOnly, wishlistIds, searchQuery, activeStoryFilter]);

  const foodGroupedSections = useMemo(() => {
    if (
      activeLayoutTemplate !== 'food' ||
      Boolean(searchQuery.trim()) ||
      featuredOnly ||
      inStockOnly ||
      wishlistOnly ||
      (selectedCategoryId !== 'all' && selectedCategoryId !== 'cat-1')
    ) {
      return null;
    }

    const groups: Array<{ id: string; name: string; items: Product[] }> = [];
    const groupedIds = new Set<string>();

    for (const cat of storefrontCategories) {
      if (cat.id === 'all' || cat.id === 'cat-1') continue;
      const items = filteredProducts.filter(p => p.category_id === cat.id);
      if (items.length > 0) {
        groups.push({ id: cat.id, name: cat.name, items });
        items.forEach(p => groupedIds.add(p.id));
      }
    }

    const ungrouped = filteredProducts.filter(p => !groupedIds.has(p.id));
    if (ungrouped.length > 0) {
      groups.push({ id: 'other-items', name: 'أصناف متنوعة', items: ungrouped });
    }

    return groups.length > 0 ? groups : null;
  }, [activeLayoutTemplate, searchQuery, featuredOnly, inStockOnly, wishlistOnly, selectedCategoryId, storefrontCategories, filteredProducts]);

  // Official Rafiq Motion Twin-Phase for Catalog Filtering & Search
  const [catalogMotionPhase, setCatalogMotionPhase] = useState<'a' | 'b'>('a');
  const prevImmediateFilterRef = useRef<string>(`${selectedCategoryId}|${featuredOnly}|${inStockOnly}|${wishlistOnly}`);
  const prevSearchRef = useRef<string>(searchQuery.trim().toLowerCase());

  useEffect(() => {
    const key = `${selectedCategoryId}|${featuredOnly}|${inStockOnly}|${wishlistOnly}`;
    if (prevImmediateFilterRef.current !== key) {
      prevImmediateFilterRef.current = key;
      setCatalogMotionPhase(prev => (prev === 'a' ? 'b' : 'a'));
    }
  }, [selectedCategoryId, featuredOnly, inStockOnly, wishlistOnly]);

  useEffect(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (prevSearchRef.current === normalized) return;
    const timer = window.setTimeout(() => {
      prevSearchRef.current = normalized;
      setCatalogMotionPhase(prev => (prev === 'a' ? 'b' : 'a'));
    }, 130);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const featuredProducts = useMemo(() => {
    return storefrontProducts.filter(p => p.is_featured === 1);
  }, [storefrontProducts]);

  const handleMobileNavSelect = (tab: string) => {
    if (tab === 'home') {
      setMobileTab('home');
      setSelectedCategoryId('all');
      setSearchQuery('');
      setFeaturedOnly(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'categories') {
      setMobileTab('categories');
      categoriesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const prefersSystemDark =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const storeSplashIsDark = isDemoRoot
    ? Boolean(baseThemePresetObj.isDark || effectiveForceDark)
    : Boolean(storeDarkMode || (!isLoadingStore ? (baseThemePresetObj.isDark || effectiveForceDark) : prefersSystemDark));
  const splashIsDark = currentView === 'admin' ? adminDarkMode : storeSplashIsDark;

  // Keep splash mounted in consistent tree position; block MOCK_STORE reveal while isSplashBlocking is true
  const mainContentNode = isSplashBlocking ? null : storeUnavailable ? (
    <Suspense fallback={null}>
      <StoreNotFoundPage
        status={storeUnavailable.status}
        message={storeUnavailable.message}
        code={storeUnavailable.code}
        requestedSlug={storeSlug}
        requestedPath={rawPathname}
        onRetry={() => setReloadNonce(n => n + 1)}
      />
    </Suspense>
  ) : currentView === 'admin' ? (
    <div className={`min-h-screen ${adminDarkMode ? 'bg-[#0E1312] text-[#E6ECEA]' : 'bg-[#F4F6F8] text-slate-900'}`}>
      <ThemeInjector preset={adminDarkMode ? 'rafiq-dark' : 'rafiq-official'} custom={null} />
      <Suspense
        fallback={
          splashMounted ? null : (
            <StoreLoaderSplash
              isVisible
              isExiting={false}
              isDarkSurface={adminDarkMode}
              storeSlug={storeSlug}
              variant="admin"
              storeNameHint={!isLoadingStore ? store.name : undefined}
            />
          )
        }
      >
        <AdminDashboardPage
          store={store}
          categories={categories}
          products={products}
          currentThemePreset={themePreset}
          adminDarkMode={adminDarkMode}
          onToggleAdminDarkMode={handleToggleAdminDarkMode}
          onThemeChange={handleThemeChange}
          onThemeCustomChange={handleThemeCustomChange}
          onUpdateStore={updated => setStore(updated)}
          onCategoriesChange={setCategories}
          onProductsChange={setProducts}
          onBackToStore={() => navigateToView('store')}
        />
      </Suspense>
    </div>
  ) : (
    <div data-storefront-root="true" className="min-h-screen flex flex-col bg-store-bg text-store-text pb-28 sm:pb-0">
      {/* Keyboard Skip to Main Content Link (B10) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-store-primary focus:text-white focus:button-sm focus:shadow-lg"
      >
        تخطي إلى المنتجات
      </a>

      {/* Dynamic Theme Injector */}
      <ThemeInjector preset={themePreset} custom={store.theme_custom} forceDark={effectiveForceDark} />

      {/* Floating Micro-Pill Toast Notification */}
      <Toast
        isVisible={toast.visible}
        toastKey={toast.key}
        message={toast.message}
        onClose={() => setToast(prev => ({ ...prev, visible: false }))}
      />

      {/* Header */}
      <Header
        store={store}
        showAnnouncementBar={themeCustom.showAnnouncementBar !== false}
        announcementText={themeCustom.announcementText}
        cartCount={cartCount}
        cartTotalPiasters={cartTotalPiasters}
        searchQuery={searchQuery}
        selectedDeliveryZone={selectedDeliveryZone}
        isDarkMode={Boolean(baseThemePresetObj.isDark || effectiveForceDark)}
        showDarkModeToggle={showHeaderDarkToggle}
        onToggleDarkMode={handleToggleStoreDarkMode}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTracker={() => setIsTrackerOpen(true)}
        onOpenDashboard={() => navigateToView('admin', 'theme')}
        onSelectZoneClick={() => setIsCartOpen(true)}
        onOpenSearchModal={() => setIsSearchModalOpen(true)}
      />

      {/* Mobile-First Discovery Order: Hero -> Quick Stories -> Compact Trust Pills */}
      {showPromoHero && (
        store.slug === 'rafiq' ? (
          <DesktopHero
            store={store}
            themeCustom={themeCustom}
            onExploreOffers={() => {
              setSelectedCategoryId('all');
              setFeaturedOnly(true);
            }}
            onOpenDashboard={() => navigateToView('admin', 'theme')}
          />
        ) : (
          <HeroPromoCarousel
            store={store}
            themeCustom={themeCustom}
            onExploreOffers={() => {
              setSelectedCategoryId('all');
              setFeaturedOnly(true);
            }}
            onExploreDelivery={() => {
              setIsCartOpen(true);
            }}
            onExploreGuarantee={() => {
              setSelectedCategoryId('all');
              setFeaturedOnly(false);
              setInStockOnly(false);
            }}
          />
        )
      )}

      {/* Mobile-First Curated Horizontal Snap Shelf Immediately Below Hero so Products Peak Above the 844px Fold */}
      {!searchQuery && (selectedCategoryId === 'all' || selectedCategoryId === 'cat-1') && !featuredOnly && featuredProducts.length > 0 && (
        <section aria-label="عروض وتخفيضات حصرية" className="sm:hidden w-full mt-2.5">
          <div className="flex items-center justify-between mb-2 px-3">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                <Flame className="w-4 h-4" strokeWidth={1.75} />
              </span>
              <h3 className="title-4 font-semibold text-store-text">اختيارات وعروض اليوم</h3>
            </div>
            <button
              type="button"
              onClick={() => setFeaturedOnly(true)}
              className="caption-3 text-store-primary cursor-pointer"
            >
              عرض الكل
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar px-3 pb-1">
            {featuredProducts.slice(0, 6).map(product => {
              const inCart = cartItems.find(i => i.product.id === product.id)?.quantity || 0;
              return (
                <div
                  key={product.id}
                  className={`flex-shrink-0 snap-start ${
                    activeLayoutTemplate === 'food'
                      ? 'w-[86vw] min-w-[288px] max-w-[360px]'
                      : 'w-[46vw] min-w-[172px] max-w-[210px]'
                  }`}
                >
                  <ProductCard
                    product={product}
                    quantityInCart={inCart}
                    layoutTemplate={activeLayoutTemplate}
                    categoryName={product.category_id ? categoryNameMap.get(product.category_id) : undefined}
                    isWishlisted={wishlistIds.has(product.id)}
                    showWishlist={showWishlist}
                    showSavingsBadge={showSavingsBadge}
                    showLowStockBadge={showLowStockBadge}
                    onAddToCart={handleAddToCart}
                    onRemoveFromCart={handleRemoveFromCart}
                    onSelectProduct={setSelectedProduct}
                    onToggleWishlist={showWishlist ? toggleWishlist : undefined}
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {showStoriesBar && (
        <StoreStoriesBar
          activeStoryId={activeStoryFilter}
          onSelectStory={handleSelectStory}
          themeCustom={themeCustom}
        />
      )}

      {showTrustBadges && (
        <RevealSection>
          <TrustBadgesStrip themeCustom={themeCustom} />
        </RevealSection>
      )}

      {/* Mobile-Only Category Pills Bar (Auto-aligned under sticky Header height) */}
      <div
        ref={categoriesSectionRef}
        style={{ top: 'var(--store-mobile-header-h, 102px)' }}
        className="sm:hidden px-3 w-full mt-2 sticky z-20 glass-header pb-1.5 border-b border-store-line"
      >
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <CategoryPills
              categories={storefrontCategories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={id => {
                setSelectedCategoryId(id);
                setMobileTab('home');
                setActiveStoryFilter(null);
                if (id === 'all' || id === 'cat-1') {
                  setFeaturedOnly(false);
                }
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => setShowMobileFilters(prev => !prev)}
            aria-expanded={showMobileFilters}
            aria-label="تصفية المنتجات"
            className={`flex items-center gap-1 px-2.5 py-2 rounded-xl border caption-4 flex-shrink-0 btn-spring cursor-pointer ${
              showMobileFilters || featuredOnly || inStockOnly || wishlistOnly
                ? 'bg-store-primary text-store-primary-contrast border-store-primary'
                : 'bg-store-card text-store-text border-store-line'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" strokeWidth={1.75} />
            {(featuredOnly || inStockOnly || wishlistOnly) && (
              <span className="w-1.5 h-1.5 rounded-full bg-store-accent" />
            )}
          </button>
        </div>

        {showMobileFilters && (
          <div className="mt-2 flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 pt-1 border-t border-store-line/60">
            <button
              type="button"
              onClick={() => setFeaturedOnly(!featuredOnly)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full caption-3 transition-colors duration-300 ease-rafiq flex-shrink-0 cursor-pointer ${
                featuredOnly
                  ? 'bg-store-accent text-store-accent-contrast'
                  : 'bg-store-card text-store-text border border-store-line'
              }`}
            >
              <Flame className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>العروض</span>
            </button>

            <button
              type="button"
              onClick={() => setInStockOnly(!inStockOnly)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full caption-3 transition-colors duration-300 ease-rafiq flex-shrink-0 cursor-pointer ${
                inStockOnly
                  ? 'bg-store-primary text-store-primary-contrast'
                  : 'bg-store-card text-store-text border border-store-line'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>المتوفر فقط</span>
            </button>

            {showWishlist && wishlistIds.size > 0 && (
              <button
                type="button"
                onClick={() => setWishlistOnly(!wishlistOnly)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full caption-3 transition-colors duration-300 ease-rafiq flex-shrink-0 cursor-pointer ${
                  wishlistOnly
                    ? 'bg-rose-600 text-white'
                    : 'bg-store-card text-store-text border border-store-line'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${wishlistOnly ? 'fill-white text-white' : 'text-rose-500'}`} strokeWidth={1.75} />
                <span className="tabular-nums">المفضلة ({wishlistIds.size})</span>
              </button>
            )}

            {(featuredOnly || inStockOnly || wishlistOnly || activeStoryFilter) && (
              <button
                type="button"
                onClick={() => {
                  setFeaturedOnly(false);
                  setInStockOnly(false);
                  setWishlistOnly(false);
                  setActiveStoryFilter(null);
                }}
                className="caption-4 text-rose-600 px-2 py-1 flex-shrink-0 cursor-pointer"
              >
                مسح
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Content Area (Adapts structure based on Layout Template) */}
      <div className={`${activeLayoutTemplate === 'boutique' ? 'max-w-6xl' : 'max-w-7xl'} mx-auto px-3 sm:px-6 lg:px-8 w-full flex-1 mt-4 sm:mt-6 mb-12`}>
        {/* Top Full-Width Category Bar for Compact & Food Templates on Desktop */}
        {(activeLayoutTemplate === 'compact' || activeLayoutTemplate === 'food') && (
          <div className="hidden lg:flex items-center justify-between gap-4 bg-store-card rounded-2xl border border-store-line px-4 py-2.5 mb-5">
            <div className="flex-1 min-w-0">
              <CategoryPills
                categories={storefrontCategories}
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={id => {
                  setSelectedCategoryId(id);
                  setActiveStoryFilter(null);
                  if (id === 'all' || id === 'cat-1') {
                    setFeaturedOnly(false);
                  }
                }}
              />
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => setFeaturedOnly(!featuredOnly)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl caption-3 border transition-colors cursor-pointer ${
                  featuredOnly
                    ? 'bg-store-accent text-store-accent-contrast border-store-accent'
                    : 'bg-store-card-subtle text-store-text border-store-line hover:border-store-primary/40'
                }`}
              >
                <Flame className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>العروض</span>
              </button>
              <button
                type="button"
                onClick={() => setInStockOnly(!inStockOnly)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl caption-3 border transition-colors cursor-pointer ${
                  inStockOnly
                    ? 'bg-store-primary text-store-primary-contrast border-store-primary'
                    : 'bg-store-card-subtle text-store-text border-store-line hover:border-store-primary/40'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>المتوفر فقط</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Categories & Info Sidebar (Hidden on Compact/Food for wider showcase) */}
          {activeLayoutTemplate !== 'compact' && activeLayoutTemplate !== 'food' && (
            <DesktopSidebar
              categories={storefrontCategories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
              featuredOnly={featuredOnly}
              onToggleFeatured={() => setFeaturedOnly(!featuredOnly)}
              inStockOnly={inStockOnly}
              onToggleInStock={() => setInStockOnly(!inStockOnly)}
              wishlistCount={wishlistIds.size}
              wishlistOnly={wishlistOnly}
              onToggleWishlistOnly={() => setWishlistOnly(!wishlistOnly)}
              store={store}
            />
          )}

          {/* Main Product Catalog */}
          <main id="main-content" className="flex-1 w-full min-w-0">
            {/* Desktop Toolbar */}
            <div className="hidden sm:flex items-center justify-between bg-store-card p-4 rounded-2xl border border-store-line mb-6 transition-colors duration-300 ease-rafiq">
              <div className="flex items-center gap-3">
                <h2 className="title-3 font-semibold text-store-text">
                  {searchQuery
                    ? `نتائج البحث عن: "${searchQuery}"`
                    : wishlistOnly
                    ? 'الأصناف في قائمة المفضلة'
                    : featuredOnly
                    ? 'العروض والتخفيضات المميزة'
                    : selectedCategoryId === 'all' || selectedCategoryId === 'cat-1'
                    ? 'كافة المنتجات المتاحة'
                    : categories.find(c => c.id === selectedCategoryId)?.name || 'الأصناف'}
                </h2>
                <span className="caption-4 bg-store-card-subtle text-store-muted border border-store-line px-3 py-1 rounded-full tabular-nums">
                  {productsTotal.toLocaleString('en-US')} صنف متاح
                </span>
              </div>

              {/* Active Filter Badges */}
              <div className="flex items-center gap-2">
                {featuredOnly && (
                  <span className="flex items-center gap-1 caption-3 bg-store-accent text-store-accent-contrast px-3 py-1 rounded-lg animate-pop">
                    <Flame className="w-3.5 h-3.5" strokeWidth={1.75} />
                    عروض مميزة
                  </span>
                )}
                {inStockOnly && (
                  <span className="flex items-center gap-1 caption-3 bg-store-primary-light text-store-primary border border-store-primary/20 px-3 py-1 rounded-lg animate-pop">
                    <CheckCircle2 className="w-3.5 h-3.5 text-store-primary" strokeWidth={1.75} />
                    المتوفر فقط
                  </span>
                )}
                {wishlistOnly && (
                  <span className="flex items-center gap-1 caption-3 bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30 px-3 py-1 rounded-lg animate-pop">
                    <Heart className="w-3.5 h-3.5 fill-current text-rose-600 dark:text-rose-400" strokeWidth={1.75} />
                    المفضلة ({wishlistIds.size})
                  </span>
                )}
                {(featuredOnly || inStockOnly || wishlistOnly || searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFeaturedOnly(false);
                      setInStockOnly(false);
                      setWishlistOnly(false);
                      setSearchQuery('');
                      setSelectedCategoryId('all');
                    }}
                    className="button-xsm text-rose-600 hover:underline mr-2 btn-spring cursor-pointer"
                  >
                    إعادة ضبط
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Category Title */}
            <div className="sm:hidden flex items-center justify-between mb-3 px-0.5">
              <h2 className="title-4 font-semibold text-store-text">
                {searchQuery
                  ? `نتائج البحث: "${searchQuery}"`
                  : featuredOnly
                  ? 'العروض والتخفيضات'
                  : selectedCategoryId === 'all' || selectedCategoryId === 'cat-1'
                  ? 'كافة الأصناف والمنتجات'
                  : categories.find(c => c.id === selectedCategoryId)?.name || 'الأصناف'}
              </h2>
              <span className="caption-4 text-store-muted tabular-nums">
                {productsTotal.toLocaleString('en-US')} صنف
              </span>
            </div>

            {/* Products Grid */}
            {isLoadingProducts ? (
              <ProductGridSkeleton
                count={8}
                gridClass={productsGridClass}
                layoutTemplate={activeLayoutTemplate}
              />
            ) : filteredProducts.length === 0 ? (
              <div data-motion-phase={catalogMotionPhase}>
                <div className="py-16 text-center text-store-muted bg-store-card rounded-3xl border border-store-line p-8">
                  <div className="w-16 h-16 rounded-2xl bg-store-primary-light text-store-primary mx-auto flex items-center justify-center mb-4 border border-store-primary/20">
                    <SearchX className="w-8 h-8" strokeWidth={1.75} />
                  </div>
                  <h4 className="title-3 font-semibold text-store-text">لا توجد أصناف مطابقة</h4>
                  <p className="body-6 text-store-muted mt-1">جرب إزالة بعض الفلاتر أو البحث بكلمة أخرى</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setFeaturedOnly(false);
                      setInStockOnly(false);
                      setWishlistOnly(false);
                      setSelectedCategoryId('all');
                    }}
                    className="mt-4 px-5 py-2.5 rounded-xl bg-store-primary hover:bg-store-primary-hover text-store-primary-contrast button-sm btn-spring cursor-pointer"
                  >
                    عرض كافة المنتجات
                  </button>
                </div>
              </div>
            ) : foodGroupedSections ? (
              <div data-motion-phase={catalogMotionPhase} className="space-y-8 motion-catalog-grid">
                {foodGroupedSections.map(section => (
                  <section key={section.id} className="space-y-3">
                    <div className="flex items-center justify-between border-b border-store-line pb-2">
                      <h3 className="title-2 font-semibold text-store-text">{section.name}</h3>
                      <span className="caption-4 bg-store-card-subtle text-store-muted border border-store-line px-2.5 py-0.5 rounded-full tabular-nums">
                        {section.items.length} أصناف
                      </span>
                    </div>
                    <div className={productsGridClass}>
                      {section.items.map(product => {
                        const inCart = cartItems.find(i => i.product.id === product.id)?.quantity || 0;
                        return (
                          <ProductCard
                            key={product.id}
                            product={product}
                            quantityInCart={inCart}
                            layoutTemplate={activeLayoutTemplate}
                            categoryName={product.category_id ? categoryNameMap.get(product.category_id) : undefined}
                            isWishlisted={wishlistIds.has(product.id)}
                            showWishlist={showWishlist}
                            showSavingsBadge={showSavingsBadge}
                            showLowStockBadge={showLowStockBadge}
                            onAddToCart={handleAddToCart}
                            onRemoveFromCart={handleRemoveFromCart}
                            onSelectProduct={setSelectedProduct}
                            onToggleWishlist={showWishlist ? toggleWishlist : undefined}
                          />
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div
                data-motion-phase={catalogMotionPhase}
                className={`${productsGridClass} motion-catalog-grid`}
              >
                {filteredProducts.map(product => {
                  const inCart = cartItems.find(i => i.product.id === product.id)?.quantity || 0;
                  return (
                    <ProductCard
                      key={product.id}
                      product={product}
                      quantityInCart={inCart}
                      layoutTemplate={activeLayoutTemplate}
                      categoryName={product.category_id ? categoryNameMap.get(product.category_id) : undefined}
                      isWishlisted={wishlistIds.has(product.id)}
                      showWishlist={showWishlist}
                      showSavingsBadge={showSavingsBadge}
                      showLowStockBadge={showLowStockBadge}
                      onAddToCart={handleAddToCart}
                      onRemoveFromCart={handleRemoveFromCart}
                      onSelectProduct={setSelectedProduct}
                      onToggleWishlist={showWishlist ? toggleWishlist : undefined}
                    />
                  );
                })}
              </div>
            )}

            {/* Infinite Scroll Sentinel & Load More Control */}
            {!isLoadingProducts && productsPage < productsTotalPages && (
              <div ref={loadMoreSentinelRef} className="mt-6 flex flex-col items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={isLoadingMoreProducts}
                  onClick={() => void handleLoadMoreProducts()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-store-card hover:bg-store-primary-light border border-store-line hover:border-store-primary/40 button-sm text-store-primary transition-colors duration-300 ease-rafiq disabled:opacity-60 cursor-pointer"
                >
                  {isLoadingMoreProducts ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />
                      <span>جاري تحميل المزيد...</span>
                    </>
                  ) : (
                    <span className="tabular-nums">
                      عرض المزيد ({filteredProducts.length.toLocaleString('en-US')} من{' '}
                      {productsTotal.toLocaleString('en-US')} صنف)
                    </span>
                  )}
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mandatory Tagline Reveal Section (B11) */}
      <TaglineRevealSection storeName={store.name} />

      {/* Storefront FAQ & Guarantee Section (A2) */}
      <RevealSection>
        <StoreFaqSection store={store} onOpenTracker={() => setIsTrackerOpen(true)} />
      </RevealSection>

      {/* Mobile Platform Signature & Promotional Card */}
      <RafiqBrandingCard variant="mobile-feed" />

      {/* Desktop Footer (Flat Deep Surface, Legal Links & Zero Dead Links) */}
      <footer
        className="hidden sm:block mt-auto border-t transition-colors duration-500 ease-rafiq"
        style={{
          backgroundColor: 'var(--store-footer-bg, #031F17)',
          color: '#FFFFFF',
          borderColor: 'var(--store-footer-line, #144436)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-right">
            {/* Store Information */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center border border-white/25 overflow-hidden p-1.5">
                  <img
                    src={store.logo_url || '/rafiq_logo.png'}
                    alt={store.name}
                    onError={e => {
                      (e.currentTarget as HTMLImageElement).src = '/rafiq_logo.png';
                    }}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h4 className="title-3 font-semibold text-white">{store.name}</h4>
                  <div className="caption-4 text-emerald-300">متجر إلكتروني رسمي ومضمون</div>
                </div>
              </div>
              <p className="body-6 text-slate-300 leading-relaxed max-w-md">
                {(store.welcome_message || 'متجر إلكتروني رسمي متصل لحظياً بنظام كاشير رفيق لإدارة المبيعات والمخزون بأسعار رسمية وجودة مضمونة.').replace(/\s+[—-]\s+/g, ' · ')}
              </p>
              {store.address && (
                <div className="flex items-center gap-2 caption-2 text-slate-200">
                  <MapPin className="w-4 h-4 text-emerald-300 flex-shrink-0" strokeWidth={1.75} />
                  <span>{store.address.replace(/\s*[•]\s*/g, ' · ')}</span>
                </div>
              )}
            </div>

            {/* Working Hours */}
            <div>
              <h5 className="caption-3 text-white mb-3 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-300" strokeWidth={1.75} />
                مواعيد العمل والتوصيل
              </h5>
              {store.working_hours ? (
                <div className="space-y-2 caption-2 text-slate-300">
                  {Object.entries(store.working_hours).map(([day, hrs]) => (
                    <div key={day} className="flex flex-col gap-1 pb-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-400">{day}:</span>
                        <span className="font-semibold text-white">{hrs}</span>
                      </div>
                      <div className="h-px w-full bg-white/10" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="caption-2 text-slate-400">مفتوح يومياً لخدمتكم</p>
              )}
            </div>

            {/* Customer Support & Quick Access */}
            <div>
              <h5 className="caption-3 text-white mb-3 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-300" strokeWidth={1.75} />
                خدمة العملاء والطلب
              </h5>
              <div className="space-y-2.5 caption-2 text-slate-300">
                <button
                  type="button"
                  onClick={() => setIsTrackerOpen(true)}
                  className="w-full text-right hover:text-white transition-colors flex items-center justify-between pb-1.5 border-b border-white/10 cursor-pointer"
                >
                  <span>تتبع حالة الطلب</span>
                  <span className="caption-4 text-emerald-300">لحظة بلحظة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="w-full text-right hover:text-white transition-colors flex items-center justify-between pb-1.5 border-b border-white/10 cursor-pointer"
                >
                  <span>سلة المشتريات</span>
                  <span className="caption-4 text-slate-400 tabular-nums">({cartCount} صنف)</span>
                </button>
                {store.whatsapp && (
                  <a
                    href={buildWhatsAppUrl(store.whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-300 transition-colors flex items-center justify-between pb-1.5 border-b border-white/10"
                  >
                    <span>مراسلة واتساب المحل</span>
                    <span className="caption-4 text-emerald-300">دعم فوري</span>
                  </a>
                )}
                {store.phone && (
                  <a
                    href={`tel:${store.phone}`}
                    className="hover:text-white transition-colors flex items-center justify-between"
                  >
                    <span>اتصال هاتفي مباشر</span>
                    <span className="caption-4 text-slate-300 font-mono" dir="ltr">{store.phone}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Executive Platform Promotional Banner */}
          <RafiqBrandingCard variant="footer-banner" />

          {/* Desktop Platform Signature & Legal Links Bar (B10) */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 caption-4 text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                جميع الحقوق محفوظة لـ <strong className="text-white">{store.name}</strong> 2026
              </span>
              <span className="text-white/25">·</span>
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                سياسة الخصوصية
              </button>
              <span className="text-white/25">·</span>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                شروط الاستخدام
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigateToView('admin', 'theme')}
                className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded-lg border border-white/15 caption-4 transition-colors cursor-pointer group"
                title="الانتقال المباشر للوحة التخصيص واستوديو الثيمات"
              >
                <Sliders className="w-3.5 h-3.5 text-store-accent group-hover:rotate-45 transition-transform duration-300 ease-rafiq" strokeWidth={1.75} />
                <span>تخصيص المتجر</span>
              </button>
              <span className="caption-4 text-slate-400">مشغّل بواسطة</span>
              <div className="flex items-center gap-1.5 text-white font-semibold caption-4 bg-white/10 px-2.5 py-1 rounded-lg border border-white/10">
                <img src="/rafiq_logo.png" alt="رفيق" className="w-4 h-4 object-contain" />
                <span>نظام كاشير رفيق الذكي · Rafiq POS</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Legal Links Row above Bottom Nav */}
      <div className="sm:hidden px-4 pb-6 flex items-center justify-center gap-3 caption-4 text-store-muted">
        <button
          type="button"
          onClick={() => setLegalDoc('privacy')}
          className="hover:text-store-primary cursor-pointer"
        >
          سياسة الخصوصية
        </button>
        <span>·</span>
        <button
          type="button"
          onClick={() => setLegalDoc('terms')}
          className="hover:text-store-primary cursor-pointer"
        >
          شروط الاستخدام
        </button>
      </div>

      {/* Floating Bottom Cart Bar */}
      <FloatingCartBar
        cartItems={cartItems}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Legal Info Modal */}
      <Suspense fallback={null}>
        <LegalModal docType={legalDoc} storeName={store.name} onClose={() => setLegalDoc(null)} />
      </Suspense>

      {/* Mobile App Bottom Nav Bar */}
      <MobileBottomNav
        activeTab={mobileTab}
        cartCount={cartCount}
        whatsappPhone={store.whatsapp || store.phone}
        onSelectTab={handleMobileNavSelect}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTracker={() => setIsTrackerOpen(true)}
      />

      {/* Modals & Drawers */}
      <ProductModal
        product={selectedProduct}
        quantityInCart={selectedProduct ? cartItems.find(i => i.product.id === selectedProduct.id)?.quantity || 0 : 0}
        categoryName={selectedProduct?.category_id ? categoryNameMap.get(selectedProduct.category_id) : undefined}
        isWishlisted={selectedProduct ? wishlistIds.has(selectedProduct.id) : false}
        showSavingsBadge={showSavingsBadge}
        onClose={handleCloseProductModal}
        onAddToCart={handleAddToCart}
        onRemoveFromCart={handleRemoveFromCart}
        onOpenCart={() => setIsCartOpen(true)}
        onToggleWishlist={showWishlist ? toggleWishlist : undefined}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        store={store}
        deliveryMethod={deliveryMethod}
        onSelectDeliveryMethod={setDeliveryMethod}
        selectedDeliveryZone={selectedDeliveryZone}
        onSelectDeliveryZone={setSelectedDeliveryZone}
        onAddToCart={handleAddToCart}
        onRemoveFromCart={handleRemoveFromCart}
        onClearItem={handleClearItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        suggestedProducts={
          showCartCrossSell
            ? (themeCustom.crossSellSource === 'all'
                ? storefrontProducts
                : (featuredProducts.length > 0 ? featuredProducts : storefrontProducts.slice(0, 6)))
            : []
        }
        showFreeShippingBar={showFreeShippingBar}
        freeShippingThresholdPiasters={freeShippingThresholdPiasters}
        freeShippingUnlockedText={themeCustom.freeShippingUnlockedText}
        showWhatsAppQuickOrder={showWhatsAppQuickOrder}
        crossSellTitle={themeCustom.cartCrossSellTitle}
      />

      <Suspense fallback={null}>
        <InstantSearchModal
          isOpen={isSearchModalOpen}
          onClose={() => setIsSearchModalOpen(false)}
          products={products}
          cartItems={cartItems}
          activeQuery={searchQuery}
          onAddToCart={handleAddToCart}
          onRemoveFromCart={handleRemoveFromCart}
          onSelectProduct={setSelectedProduct}
          onSelectQueryFilter={q => {
            setSearchQuery(q);
            setSelectedCategoryId('all');
          }}
        />

        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          cartItems={cartItems}
          store={store}
          deliveryMethod={deliveryMethod}
          selectedDeliveryZone={selectedDeliveryZone}
          createOrderApi={orderData => apiClient.createOrder(storeSlug, orderData, isDemoRoot)}
          onOrderCompleted={(orderNum, total, payMethod, receiptImg) => {
            setLastOrderNumber(orderNum);
            setLastOrderTotal(total);
            setLastOrderPaymentMethod(payMethod || 'cash');
            setLastOrderReceipt(receiptImg || null);
            setCartItems([]);
            setIsCheckoutOpen(false);
            setIsSuccessOpen(true);
            if (!isDemoRoot) {
              apiClient
                .getProducts(storeSlug, undefined, false)
                .then(fresh => setProducts(fresh))
                .catch(() => {});
            }
          }}
        />

        <OrderSuccessModal
          isOpen={isSuccessOpen}
          orderNumber={lastOrderNumber}
          totalPiasters={lastOrderTotal}
          storePhone={store.whatsapp || store.phone}
          storeName={store.name}
          paymentMethod={lastOrderPaymentMethod}
          receiptImage={lastOrderReceipt}
          onClose={() => setIsSuccessOpen(false)}
          onTrackOrder={() => {
            setIsSuccessOpen(false);
            setIsTrackerOpen(true);
          }}
        />

        <OrderTrackerModal
          isOpen={isTrackerOpen}
          onClose={() => setIsTrackerOpen(false)}
          trackOrderApi={(num, ph) => apiClient.trackOrder(storeSlug, num, ph, isDemoRoot)}
        />
      </Suspense>
    </div>
  );

  return (
    <>
      <StoreLoaderSplash
        isVisible={splashMounted}
        isExiting={splashExiting}
        isDarkSurface={splashIsDark}
        storeSlug={storeSlug}
        variant={currentView === 'admin' ? 'admin' : 'store'}
        storeNameHint={!isLoadingStore ? store.name : undefined}
      />
      {mainContentNode}
    </>
  );
};

const LANDING_MIN_DWELL_MS = 1950;
const LANDING_SAFETY_TIMEOUT_MS = 2850;
const LANDING_READY_HOLD_MS = 380;
const LANDING_EXIT_DURATION_MS = 500;

const LandingRootExperience: React.FC = () => {
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const bootStartedAtRef = useRef<number>(Date.now());
  const [chunkMounted, setChunkMounted] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [minDwellDone, setMinDwellDone] = useState(() => prefersReducedMotion);
  const [safetyTimedOut, setSafetyTimedOut] = useState(false);
  const [progress, setProgress] = useState(() => (prefersReducedMotion ? 100 : 12));
  const [stage, setStage] = useState<'boot' | 'scene' | 'ready'>(() =>
    prefersReducedMotion ? 'ready' : 'boot'
  );
  const [splashVisible, setSplashVisible] = useState(true);
  const [splashExiting, setSplashExiting] = useState(false);
  const [heroRevealReady, setHeroRevealReady] = useState(() => prefersReducedMotion);

  const handleChunkMounted = useCallback(() => {
    setChunkMounted(true);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  useEffect(() => {
    const safetyTimer = window.setTimeout(
      () => setSafetyTimedOut(true),
      LANDING_SAFETY_TIMEOUT_MS
    );
    if (prefersReducedMotion) {
      return () => window.clearTimeout(safetyTimer);
    }
    const dwellTimer = window.setTimeout(() => setMinDwellDone(true), LANDING_MIN_DWELL_MS);
    return () => {
      window.clearTimeout(dwellTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [prefersReducedMotion]);

  const readyToReveal = minDwellDone && (sceneReady || safetyTimedOut);

  useEffect(() => {
    if (readyToReveal) {
      setProgress(100);
      setStage('ready');
      return;
    }

    const updateCurve = () => {
      const elapsed = Date.now() - bootStartedAtRef.current;
      const ratio = Math.max(0, Math.min(1, elapsed / LANDING_MIN_DWELL_MS));
      const easedTarget = Math.round(12 + 85 * (1 - Math.pow(1 - ratio, 1.9)));
      const cap = sceneReady ? 97 : chunkMounted ? 84 : 48;
      const clamped = Math.min(cap, easedTarget);
      setProgress(prev => Math.max(prev, clamped));
      if (chunkMounted && clamped >= 44) {
        setStage('scene');
      } else {
        setStage('boot');
      }
    };

    updateCurve();
    const tickTimer = window.setInterval(updateCurve, 45);
    return () => window.clearInterval(tickTimer);
  }, [readyToReveal, chunkMounted, sceneReady]);

  useEffect(() => {
    if (!readyToReveal || !splashVisible) return;
    const holdMs = prefersReducedMotion ? 40 : LANDING_READY_HOLD_MS;
    const exitMs = prefersReducedMotion ? 220 : LANDING_EXIT_DURATION_MS;
    let unmountTimer: number | null = null;
    const holdTimer = window.setTimeout(() => {
      setSplashExiting(true);
      setHeroRevealReady(true);
      unmountTimer = window.setTimeout(() => {
        setSplashVisible(false);
      }, exitMs);
    }, holdMs);
    return () => {
      window.clearTimeout(holdTimer);
      if (unmountTimer !== null) window.clearTimeout(unmountTimer);
    };
  }, [readyToReveal, splashVisible, prefersReducedMotion]);

  return (
    <>
      <LandingLoaderSplash
        isVisible={splashVisible}
        isExiting={splashExiting}
        progress={progress}
        stage={stage}
      />
      <Suspense fallback={null}>
        <LandingPage
          onChunkMounted={handleChunkMounted}
          onSceneReady={handleSceneReady}
          revealReady={heroRevealReady}
        />
      </Suspense>
    </>
  );
};

export const App: React.FC = () => {
  const isLandingRoot = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const segments = (window.location.pathname || '/')
      .replace(/^\/+|\/+$/g, '')
      .split('/')
      .filter(Boolean);
    if (segments.length > 0) return false;
    const params = new URLSearchParams(window.location.search);
    if (
      params.get('admin') === '1' ||
      params.get('view') === 'admin' ||
      params.has('product')
    ) {
      return false;
    }
    return true;
  }, []);

  if (isLandingRoot) {
    return <LandingRootExperience />;
  }

  return <StorefrontApp />;
};

export default App;
