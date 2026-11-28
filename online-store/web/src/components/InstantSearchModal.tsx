import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { Product, CartItem } from '../types';
import { useModalAnimation } from '../hooks/useModalAnimation';
import { formatUnitArabic } from '../utils/unitFormatter';
import {
  Search,
  X,
  Clock,
  Flame,
  ShoppingBag,
  Plus,
  Minus,
  ArrowLeft,
  Package,
  TrendingUp,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  cartItems: CartItem[];
  activeQuery?: string;
  onAddToCart: (product: Product) => void;
  onRemoveFromCart: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onSelectQueryFilter?: (query: string) => void;
}

const RECENT_SEARCHES_KEY = 'rafiq_store_recent_searches_v1';
const TRENDING_KEYWORDS = ['جبن', 'أرز', 'زيت', 'شاي', 'حليب', 'سكر', 'مكرونة', 'منظفات'];

export const InstantSearchModal: React.FC<Props> = ({
  isOpen,
  onClose,
  products,
  cartItems,
  activeQuery = '',
  onAddToCart,
  onRemoveFromCart,
  onSelectProduct,
  onSelectQueryFilter,
}) => {
  const { mounted, visible } = useModalAnimation(isOpen, 260);
  const [query, setQuery] = useState(activeQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);

  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
    } catch {
      return [];
    }
  });

  // Sync modal input with storefront's active search query whenever the modal opens
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setQuery(activeQuery);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, activeQuery]);

  useEffect(() => {
    if (visible && inputRef.current) {
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [visible]);

  const handleQueryChange = (nextValue: string) => {
    setQuery(nextValue);
    // If user erases/clears the modal input while a storefront filter is active, clear the Header filter too
    if (!nextValue.trim() && activeQuery && onSelectQueryFilter) {
      onSelectQueryFilter('');
    }
  };

  const handleClearInput = () => {
    setQuery('');
    if (activeQuery && onSelectQueryFilter) {
      onSelectQueryFilter('');
    }
    inputRef.current?.focus();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const saveRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches(prev => {
      const filtered = prev.filter(t => t.toLowerCase() !== clean.toLowerCase());
      const updated = [clean, ...filtered].slice(0, 6);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {}
  };

  const handleSelectKeyword = (term: string) => {
    setQuery(term);
    saveRecentSearch(term);
    if (onSelectQueryFilter) {
      onSelectQueryFilter(term);
    }
  };

  const matchingProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(p => {
        if (p.is_online === 0) return false;
        const nameMatch = p.name.toLowerCase().includes(q);
        const barcodeMatch = p.barcode ? p.barcode.toLowerCase().includes(q) : false;
        return nameMatch || barcodeMatch;
      })
      .slice(0, 10);
  }, [products, query]);

  if (!mounted) return null;

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 md:pt-16 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 ease-rafiq ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="البحث الفوري في المنتجات"
        onClick={e => e.stopPropagation()}
        className={`w-full max-w-2xl bg-store-card rounded-3xl shadow-2xl border border-store-line overflow-hidden flex flex-col max-h-[85dvh] transition-[transform,opacity] duration-300 ease-rafiq ${
          visible ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 -translate-y-4'
        }`}
      >
        {/* Search Header Bar */}
        <div className="p-4 border-b border-store-line flex items-center gap-3 bg-store-card-subtle flex-shrink-0">
          <Search className="w-5 h-5 text-store-primary flex-shrink-0" strokeWidth={1.75} />
          <input
            ref={inputRef}
            id="instant-search-input"
            name="instant_search"
            type="text"
            value={query}
            onChange={e => handleQueryChange(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && query.trim()) {
                saveRecentSearch(query);
                if (onSelectQueryFilter) {
                  onSelectQueryFilter(query.trim());
                  onClose();
                }
              }
            }}
            placeholder="ابحث بالاسم أو الباركود أو الصنف..."
            className="flex-1 bg-transparent text-sm sm:text-base font-medium text-store-text placeholder:text-store-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={handleClearInput}
              className="p-1.5 rounded-lg text-store-muted hover:text-store-text hover:bg-store-line/50 transition-colors duration-300 ease-rafiq cursor-pointer"
              title="مسح"
              aria-label="مسح البحث"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 button-xsm text-store-muted hover:text-store-text rounded-xl hover:bg-store-line/50 transition-colors duration-300 ease-rafiq cursor-pointer"
          >
            إلغاء
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {!query.trim() && (
            <div className="space-y-5">
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="caption-3 text-store-muted flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-store-primary" strokeWidth={1.75} />
                      <span>عمليات البحث الأخيرة</span>
                    </h4>
                    <button
                      type="button"
                      onClick={handleClearRecent}
                      className="caption-4 text-store-muted hover:text-rose-600 transition-colors duration-300 ease-rafiq cursor-pointer"
                    >
                      مسح السجل
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectKeyword(term)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-store-card-subtle hover:bg-store-primary-light border border-store-line hover:border-store-primary/30 caption-3 text-store-text btn-spring cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5 text-store-muted" strokeWidth={1.75} />
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="caption-3 text-store-muted mb-2.5 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-600" strokeWidth={1.75} />
                  <span>الأكثر بحثاً في المحل</span>
                </h4>
                <div className="flex flex-wrap gap-2">
                  {TRENDING_KEYWORDS.map((kw, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectKeyword(kw)}
                      className="group flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-store-card hover:bg-store-primary hover:text-store-primary-contrast border border-store-line caption-3 text-store-text btn-spring cursor-pointer"
                    >
                      <TrendingUp className="w-3.5 h-3.5 text-store-primary group-hover:text-white" strokeWidth={1.75} />
                      <span>{kw}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {query.trim() && (
            <div className="space-y-2">
              <div className="flex items-center justify-between caption-3 text-store-muted pb-2 border-b border-store-line">
                <span>نتائج البحث عن: "{query}"</span>
                <span className="tabular-nums font-mono">{matchingProducts.length} نتائج</span>
              </div>

              {matchingProducts.length === 0 ? (
                <div className="py-10 text-center text-store-muted">
                  <Package className="w-10 h-10 mx-auto mb-2 text-store-muted/60" strokeWidth={1.5} />
                  <p className="body-4 text-store-text">لا توجد منتجات مطابقة لهذا البحث</p>
                  <p className="caption-5 text-store-muted mt-1">
                    تأكد من كتابة الاسم بشكل صحيح أو جرب كلمة بحث أخرى
                  </p>
                </div>
              ) : (
                matchingProducts.map(product => {
                  const inCart = cartItems.find(i => i.product.id === product.id)?.quantity || 0;
                  const pricePounds = (product.price_piasters / 100).toFixed(2);
                  const isOutOfStock = !product.in_stock || product.stock_quantity <= 0;

                  return (
                    <div
                      key={product.id}
                      onClick={() => {
                        saveRecentSearch(query);
                        onSelectProduct(product);
                        onClose();
                      }}
                      className="group flex items-center justify-between gap-3 p-3 rounded-2xl hover:bg-store-card-subtle border border-transparent hover:border-store-line transition-colors duration-300 ease-rafiq cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-store-card-subtle border border-store-line flex items-center justify-center p-1 overflow-hidden flex-shrink-0">
                          {product.image_urls && product.image_urls[0] ? (
                            <img
                              src={product.image_urls[0]}
                              alt={product.name}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 ease-rafiq"
                            />
                          ) : (
                            <Package className="w-6 h-6 text-store-muted" strokeWidth={1.75} />
                          )}
                        </div>

                        <div className="min-w-0">
                          <h5 className="title-4 font-semibold text-store-text truncate group-hover:text-store-primary transition-colors duration-300 ease-rafiq">
                            {product.name}
                          </h5>
                          <div className="flex items-center gap-2 caption-5 text-store-muted mt-0.5">
                            <span>الوحدة: {formatUnitArabic(product.unit_name)}</span>
                            {product.barcode && <span>· باركود: {product.barcode}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-left">
                          <div className="text-sm font-semibold text-store-primary tabular-nums">
                            {pricePounds} <span className="caption-4 font-medium">ج.م</span>
                          </div>
                          {product.compare_price && product.compare_price > product.price_piasters && (
                            <div className="caption-5 text-store-muted line-through tabular-nums">
                              {(product.compare_price / 100).toFixed(2)} ج.م
                            </div>
                          )}
                        </div>

                        <div onClick={e => e.stopPropagation()} className="flex-shrink-0">
                          {isOutOfStock ? (
                            <span className="caption-4 text-store-muted bg-store-card-subtle px-2 py-1 rounded-lg border border-store-line">
                              غير متوفر
                            </span>
                          ) : inCart > 0 ? (
                            <div className="flex items-center bg-store-primary text-store-primary-contrast rounded-xl p-0.5">
                              <button
                                type="button"
                                onClick={() => onRemoveFromCart(product.id)}
                                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/20 btn-spring cursor-pointer"
                                title="تقليل"
                              >
                                <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
                              </button>
                              <span className="w-5 text-center font-semibold text-xs tabular-nums">
                                {inCart}
                              </span>
                              <button
                                type="button"
                                onClick={() => onAddToCart(product)}
                                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/20 btn-spring cursor-pointer"
                                title="زيادة"
                              >
                                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                saveRecentSearch(query);
                                onAddToCart(product);
                              }}
                              className="inline-flex items-center gap-1 bg-store-primary hover:bg-store-primary-hover text-store-primary-contrast px-3 py-1.5 rounded-xl button-xsm btn-spring cursor-pointer"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.75} />
                              <span>أضف</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {query.trim() && matchingProducts.length > 0 && (
          <div className="p-3 bg-store-card-subtle border-t border-store-line flex items-center justify-between caption-2">
            <span className="text-store-muted">اضغط Enter لعرض كافة النتائج في المتجر</span>
            <button
              type="button"
              onClick={() => {
                saveRecentSearch(query);
                if (onSelectQueryFilter) {
                  onSelectQueryFilter(query.trim());
                  onClose();
                }
              }}
              className="button-sm text-store-primary hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>عرض في المتجر</span>
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
