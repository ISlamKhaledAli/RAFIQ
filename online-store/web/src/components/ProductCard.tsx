import React from 'react';
import type { Product } from '../types';
import { formatUnitArabic } from '../utils/unitFormatter';
import {
  Plus,
  Minus,
  Star,
  ShoppingBag,
  Heart,
  Clock,
  ShieldCheck,
  Eye,
} from 'lucide-react';
import type { StoreLayoutTemplate } from './ThemeInjector';
import { ProductVisualArt } from './ProductVisualArt';

interface Props {
  product: Product;
  quantityInCart: number;
  layoutTemplate?: StoreLayoutTemplate;
  categoryName?: string | null;
  isWishlisted?: boolean;
  showWishlist?: boolean;
  showSavingsBadge?: boolean;
  showLowStockBadge?: boolean;
  onAddToCart: (product: Product) => void;
  onRemoveFromCart: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist?: (productId: string) => void;
}

export const ProductCard: React.FC<Props> = ({
  product,
  quantityInCart,
  layoutTemplate = 'classic',
  categoryName,
  isWishlisted = false,
  showWishlist = true,
  showSavingsBadge = true,
  showLowStockBadge = true,
  onAddToCart,
  onRemoveFromCart,
  onSelectProduct,
  onToggleWishlist,
}) => {
  // Integer arithmetic: piasters converted to EGP string format only for final UI display!
  const pricePounds = (product.price_piasters / 100).toFixed(2);
  const comparePounds = product.compare_price ? (product.compare_price / 100).toFixed(2) : null;
  const hasDiscount = Boolean(product.compare_price && product.compare_price > product.price_piasters);
  const discountPercent =
    hasDiscount && product.compare_price
      ? Math.round(((product.compare_price - product.price_piasters) / product.compare_price) * 100)
      : 0;

  const savingsPounds =
    hasDiscount && product.compare_price
      ? Math.floor((product.compare_price - product.price_piasters) / 100)
      : null;

  const isOutOfStock = !product.in_stock || product.stock_quantity <= 0;
  const stockUnits = Math.round(product.stock_quantity / 1000);
  const isLowStock = !isOutOfStock && stockUnits > 0 && stockUnits <= 5;

  const isCompact = layoutTemplate === 'compact';
  const isBoutique = layoutTemplate === 'boutique';
  const isFood = layoutTemplate === 'food';
  const isPharmacy = layoutTemplate === 'pharmacy';

  // -------------------------------------------------------------
  // TEMPLATE 3: Food & Restaurant Card (Horizontal Appetite Layout)
  // -------------------------------------------------------------
  if (isFood) {
    return (
      <article
        style={{ borderRadius: 'var(--store-radius-card, 24px)' }}
        className="group relative bg-store-card border border-store-line hover:border-store-primary/50 hover:shadow-md card-lift flex flex-row items-stretch p-3 sm:p-4 gap-3.5 sm:gap-4 overflow-hidden"
      >
        <div
          onClick={() => onSelectProduct(product)}
          className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-xl bg-store-card-subtle flex-shrink-0 flex items-center justify-center cursor-pointer overflow-hidden border border-store-line/60"
        >
          {product.image_urls && product.image_urls.length > 0 ? (
            <img
              src={product.image_urls[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-rafiq"
              loading="lazy"
            />
          ) : (
            <ProductVisualArt product={product} categoryName={categoryName} compact />
          )}

          {hasDiscount && (
            <span dir="ltr" className="absolute top-2 right-2 bg-rose-600 text-white caption-3 px-2 py-0.5 rounded-md tabular-nums">
              -{discountPercent}%
            </span>
          )}

          {isOutOfStock && (
            <div className="absolute inset-0 bg-slate-900/70 flex items-center justify-center p-2 text-center">
              <span className="bg-rose-600 text-white caption-3 px-2 py-0.5 rounded-md">
                نفد
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div onClick={() => onSelectProduct(product)} className="cursor-pointer">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 caption-4 text-amber-800 bg-amber-50 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30 px-2 py-0.5 rounded-md">
                <Clock className="w-3 h-3 text-amber-700 dark:text-amber-300" strokeWidth={1.75} />
                <span>15 إلى 25 دقيقة</span>
              </span>
              {product.is_featured === 1 && (
                <span className="inline-flex items-center gap-1 caption-3 text-store-primary bg-store-primary-light px-2 py-0.5 rounded-md">
                  <Star className="w-3 h-3 fill-current" strokeWidth={1.75} />
                  <span>الأكثر طلباً</span>
                </span>
              )}
            </div>

            <h3 className="title-4 sm:title-3 font-semibold text-store-text line-clamp-1 group-hover:text-store-primary transition-colors duration-300 ease-rafiq">
              {product.name}
            </h3>

            {product.description && (
              <p className="caption-5 text-store-muted line-clamp-2 mt-1 leading-relaxed">
                {product.description}
              </p>
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-store-line/60 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-semibold text-store-primary tracking-tight tabular-nums">
                  {pricePounds}
                </span>
                <span className="caption-4 text-store-muted">ج.م</span>
              </div>
              {hasDiscount && (
                <span className="caption-5 text-store-muted line-through block tabular-nums">
                  {comparePounds} ج.م
                </span>
              )}
            </div>

            <div>
              {isOutOfStock ? (
                <span className="caption-4 text-store-muted bg-store-card-subtle px-2.5 py-1.5 rounded-lg">
                  غير متوفر
                </span>
              ) : quantityInCart > 0 ? (
                <div className="flex items-center bg-store-primary text-white rounded-xl p-1">
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      onRemoveFromCart(product.id);
                    }}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 btn-spring text-white cursor-pointer"
                    title="تقليل"
                    aria-label="تقليل الكمية"
                  >
                    <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                  <span className="w-6 text-center font-semibold text-xs text-white tabular-nums">
                    {quantityInCart}
                  </span>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      onAddToCart(product);
                    }}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 btn-spring text-white cursor-pointer"
                    title="زيادة"
                    aria-label="زيادة الكمية"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    onAddToCart(product);
                  }}
                  style={{ borderRadius: 'var(--store-radius-btn, 12px)' }}
                  className="inline-flex items-center gap-1.5 bg-store-primary hover:bg-store-primary-hover btn-spring text-white px-3.5 py-2 button-xsm min-h-[38px] cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>أضف</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }

  // -------------------------------------------------------------
  // TEMPLATES 1, 2, 4 & CLASSIC: Mobile-First Boutique Studio Cards
  // -------------------------------------------------------------
  return (
    <article
      style={{ borderRadius: 'var(--store-radius-card, 24px)' }}
      className={`group relative bg-store-card border border-store-line hover:border-store-primary/50 hover:shadow-md card-lift flex flex-col justify-between overflow-hidden ${
        isCompact
          ? 'p-2.5 sm:p-3'
          : isBoutique
          ? 'p-3 sm:p-4'
          : isPharmacy
          ? 'p-3 border-teal-500/25'
          : 'p-2.5 sm:p-3'
      }`}
    >
      {/* Top Group: Studio Stage + Info */}
      <div>
        <div
          onClick={() => onSelectProduct(product)}
          className={`relative w-full rounded-xl bg-store-card-subtle flex items-center justify-center cursor-pointer overflow-hidden border border-store-line/60 ${
            isBoutique ? 'aspect-[4/5]' : isCompact ? 'aspect-[4/3]' : 'aspect-[5/4] sm:aspect-square'
          }`}
        >
          {product.image_urls && product.image_urls.length > 0 ? (
            <img
              src={product.image_urls[0]}
              alt={product.name}
              className={`w-full h-full p-2.5 group-hover:scale-105 transition-transform duration-500 ease-rafiq ${
                isBoutique ? 'object-cover p-0' : 'object-contain'
              }`}
              loading="lazy"
            />
          ) : (
            <ProductVisualArt product={product} categoryName={categoryName} compact />
          )}

          {/* Pharmacy Trust Badge */}
          {isPharmacy && (
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-center pointer-events-none z-10">
              <span className="bg-store-card/95 border border-store-line text-store-primary caption-3 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" strokeWidth={1.75} />
                <span>أصلي ومضمون</span>
              </span>
            </div>
          )}

          {/* Top Badges & Wishlist Controls (Clean single-line pills, zero center-stage collision) */}
          <div className="absolute top-2 right-2 left-2 flex items-start justify-between pointer-events-none z-10">
            <div className="flex flex-col gap-1 items-start max-w-[calc(100%-38px)]">
              {hasDiscount ? (
                <span className="bg-rose-600 text-white caption-3 px-2 py-0.5 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span dir="ltr" className="tabular-nums">-{discountPercent}%</span>
                  {showSavingsBadge && savingsPounds && savingsPounds > 0 && (
                    <>
                      <span className="hidden sm:inline-block w-px h-3 bg-white/30" aria-hidden="true" />
                      <span className="hidden sm:inline caption-4 text-white tabular-nums">وفر {savingsPounds} ج.م</span>
                    </>
                  )}
                </span>
              ) : product.is_featured === 1 ? (
                <span className="bg-amber-600 text-white caption-3 px-2 py-0.5 rounded-md inline-flex items-center gap-1 whitespace-nowrap">
                  <Star className="w-3 h-3 fill-current" strokeWidth={1.75} />
                  <span>مميز</span>
                </span>
              ) : null}

              {showLowStockBadge && isLowStock && (
                <span className="bg-amber-700 text-white caption-4 px-2 py-0.5 rounded-md tabular-nums whitespace-nowrap">
                  متبقي {stockUnits}
                </span>
              )}
            </div>

            {showWishlist && onToggleWishlist && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onToggleWishlist(product.id);
                }}
                className="pointer-events-auto w-8 h-8 rounded-lg bg-store-card/95 flex items-center justify-center text-store-muted hover:text-rose-600 btn-spring border border-store-line cursor-pointer"
                title={isWishlisted ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                aria-label={isWishlisted ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
              >
                <Heart
                  strokeWidth={1.75}
                  className={`w-4 h-4 transition-colors duration-300 ease-rafiq ${
                    isWishlisted ? 'fill-rose-500 text-rose-500 animate-pop' : ''
                  }`}
                />
              </button>
            )}
          </div>

          {/* Quick View Button for Boutique */}
          {isBoutique && !isOutOfStock && (
            <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-rafiq hidden sm:flex">
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onSelectProduct(product);
                }}
                className="w-full py-2 rounded-lg bg-store-card/95 text-store-text caption-3 border border-store-line flex items-center justify-center gap-1.5 hover:bg-store-primary hover:text-white transition-colors duration-300 ease-rafiq cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>معاينة القطعة</span>
              </button>
            </div>
          )}

          {/* Out of stock overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-slate-900/65 flex items-center justify-center p-2 text-center">
              <span className="bg-rose-600 text-white caption-3 px-3 py-1 rounded-lg">
                نفذ من المخزون
              </span>
            </div>
          )}
        </div>

        {/* Product Information */}
        <div onClick={() => onSelectProduct(product)} className="mt-2.5 sm:mt-3 cursor-pointer">
          <div className="caption-5 text-store-muted mb-1 flex items-center justify-between gap-1">
            {isPharmacy ? (
              <span className="text-teal-800 bg-teal-50 border border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30 px-2 py-0.5 rounded-md truncate">
                {formatUnitArabic(product.unit_name)}
              </span>
            ) : (
              <span className="truncate">{formatUnitArabic(product.unit_name)}</span>
            )}
            {hasDiscount && product.is_featured === 1 && (
              <span className="text-amber-700 dark:text-amber-300 inline-flex items-center gap-0.5 flex-shrink-0">
                <Star className="w-3 h-3 fill-current" strokeWidth={1.75} />
                <span className="hidden sm:inline">مميز</span>
              </span>
            )}
          </div>

          <h3
            className={`font-semibold text-store-text line-clamp-2 leading-snug group-hover:text-store-primary transition-colors duration-300 ease-rafiq min-h-[2.5rem] ${
              isBoutique ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
            }`}
          >
            {product.name}
          </h3>
        </div>
      </div>

      {/* Bottom-Pinned Price & Action Row */}
      <div className="mt-2.5 sm:mt-3 pt-2.5 border-t border-store-line/60 flex items-center justify-between gap-1.5">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1">
            <span
              className={`font-semibold text-store-primary tracking-tight tabular-nums ${
                isBoutique ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
              }`}
            >
              {pricePounds}
            </span>
            <span className="caption-5 text-store-muted">ج.م</span>
          </div>
          <div className="min-h-[1rem]">
            {hasDiscount && (
              <span className="caption-5 text-store-muted line-through tabular-nums">
                {comparePounds} ج.م
              </span>
            )}
          </div>
        </div>

        <div className="flex-shrink-0">
          {isOutOfStock ? (
            <span className="caption-4 text-store-muted bg-store-card-subtle px-2 py-1 rounded-lg border border-store-line">
              غير متوفر
            </span>
          ) : quantityInCart > 0 ? (
            <div className="flex items-center bg-store-primary text-white rounded-xl p-0.5 animate-pop">
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onRemoveFromCart(product.id);
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg hover:bg-white/20 btn-spring text-white cursor-pointer"
                title="تقليل"
                aria-label="تقليل الكمية"
              >
                <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
              <span className="w-5 sm:w-6 text-center font-semibold text-xs sm:text-sm text-white tabular-nums">
                {quantityInCart}
              </span>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onAddToCart(product);
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg hover:bg-white/20 btn-spring text-white cursor-pointer"
                title="زيادة"
                aria-label="زيادة الكمية"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                onAddToCart(product);
              }}
              style={{ borderRadius: 'var(--store-radius-btn, 12px)' }}
              className="inline-flex items-center gap-1 bg-store-primary hover:bg-store-primary-hover btn-spring text-white px-2.5 sm:px-3 py-1.5 sm:py-2 button-xsm min-h-[34px] sm:min-h-[36px] cursor-pointer"
              title="إضافة إلى السلة"
            >
              <Plus className="w-3.5 h-3.5 sm:hidden" strokeWidth={2} />
              <ShoppingBag className="w-3.5 h-3.5 hidden sm:inline" strokeWidth={1.75} />
              <span>أضف</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
