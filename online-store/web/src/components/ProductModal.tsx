import React, { useState, useEffect } from 'react';
import type { Product } from '../types';
import { useModalAnimation } from '../hooks/useModalAnimation';
import { useSwipeDownDismiss } from '../hooks/useSwipeDownDismiss';
import { formatUnitArabic } from '../utils/unitFormatter';
import { ProductVisualArt } from './ProductVisualArt';
import {
  X,
  Check,
  Plus,
  Minus,
  Barcode,
  ShoppingBag,
  ShieldCheck,
  Star,
  ArrowLeft,
  Heart,
  Share2,
  Truck,
  CheckCircle2,
} from 'lucide-react';

interface Props {
  product: Product | null;
  quantityInCart: number;
  categoryName?: string | null;
  isWishlisted?: boolean;
  showSavingsBadge?: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onRemoveFromCart: (productId: string) => void;
  onOpenCart?: () => void;
  onToggleWishlist?: (productId: string) => void;
}

export const ProductModal: React.FC<Props> = ({
  product,
  quantityInCart,
  categoryName,
  isWishlisted = false,
  showSavingsBadge = true,
  onClose,
  onAddToCart,
  onRemoveFromCart,
  onOpenCart,
  onToggleWishlist,
}) => {
  const [cachedProduct, setCachedProduct] = useState<Product | null>(product);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (product) {
      setCachedProduct(product);
      setActiveImageIndex(0);
      setCopiedLink(false);
    }
  }, [product]);

  const activeProduct = product || cachedProduct;
  const isOpen = Boolean(product);
  const { mounted, visible } = useModalAnimation(isOpen, 300);

  const { dragHandleProps, sheetStyle } = useSwipeDownDismiss({
    onClose,
    threshold: 75,
  });

  if (!mounted || !activeProduct) return null;

  const pricePounds = (activeProduct.price_piasters / 100).toFixed(2);
  const comparePounds = activeProduct.compare_price ? (activeProduct.compare_price / 100).toFixed(2) : null;
  const hasDiscount = Boolean(activeProduct.compare_price && activeProduct.compare_price > activeProduct.price_piasters);
  const discountPercent =
    hasDiscount && activeProduct.compare_price
      ? Math.round(((activeProduct.compare_price - activeProduct.price_piasters) / activeProduct.compare_price) * 100)
      : 0;
  const savingsPounds =
    hasDiscount && activeProduct.compare_price
      ? Math.floor((activeProduct.compare_price - activeProduct.price_piasters) / 100)
      : null;

  const isOutOfStock = !activeProduct.in_stock || activeProduct.stock_quantity <= 0;
  const stockUnits = Math.round(activeProduct.stock_quantity / 1000);
  const isLowStock = !isOutOfStock && stockUnits > 0 && stockUnits <= 5;

  const images = activeProduct.image_urls && activeProduct.image_urls.length > 0 ? activeProduct.image_urls : [];

  const handleShare = () => {
    try {
      const shareUrl = new URL(window.location.href);
      shareUrl.searchParams.set('product', activeProduct.id);
      if (navigator.clipboard) {
        void navigator.clipboard.writeText(shareUrl.toString());
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2200);
      }
    } catch {}
  };

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 ease-rafiq ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={e => e.stopPropagation()}
        className={`relative w-full max-w-2xl bg-store-card rounded-t-3xl sm:rounded-3xl shadow-2xl border border-store-line overflow-hidden flex flex-col max-h-[92dvh] transition-[transform,opacity] duration-300 ease-rafiq ${
          visible
            ? 'translate-y-0 sm:scale-100 opacity-100'
            : 'translate-y-full sm:translate-y-4 sm:scale-95 opacity-0'
        }`}
        style={sheetStyle}
      >
        <div
          {...dragHandleProps}
          className="sm:hidden w-full py-2.5 flex items-center justify-center cursor-grab active:cursor-grabbing flex-shrink-0 touch-none"
        >
          <div className="w-12 h-1.5 bg-store-line rounded-full" />
        </div>

        {/* Top Control Buttons */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="p-2 rounded-xl bg-store-card-subtle hover:bg-store-primary-light text-store-muted hover:text-store-text border border-store-line transition-colors duration-300 ease-rafiq btn-spring relative cursor-pointer"
            title="مشاركة رابط الصنف"
            aria-label="مشاركة رابط الصنف"
          >
            {copiedLink ? (
              <CheckCircle2 className="w-4 h-4 text-store-secondary animate-pop" strokeWidth={1.75} />
            ) : (
              <Share2 className="w-4 h-4" strokeWidth={1.75} />
            )}
            {copiedLink && (
              <span className="absolute top-full left-0 mt-1 bg-store-text text-white caption-4 px-2 py-0.5 rounded-md shadow-md whitespace-nowrap">
                تم نسخ الرابط
              </span>
            )}
          </button>

          {onToggleWishlist && (
            <button
              type="button"
              onClick={() => onToggleWishlist(activeProduct.id)}
              className="p-2 rounded-xl bg-store-card-subtle hover:bg-rose-50 text-store-muted hover:text-rose-500 border border-store-line transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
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

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-store-card-subtle hover:bg-store-primary-light text-store-muted hover:text-store-text border border-store-line transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
            title="إغلاق"
            aria-label="إغلاق النافذة"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 overflow-y-auto">
          <div className="sm:col-span-5 bg-store-card-subtle flex flex-col items-center justify-between border-b sm:border-b-0 sm:border-l border-store-line min-h-[220px] sm:min-h-[340px] relative">
            <div className="flex-1 w-full flex items-center justify-center">
              {images.length > 0 ? (
                <img
                  src={images[activeImageIndex] || images[0]}
                  alt={activeProduct.name}
                  className="max-h-52 sm:max-h-64 p-5 object-contain transition-all duration-300 ease-rafiq"
                />
              ) : (
                <div className="w-full h-56 sm:h-full">
                  <ProductVisualArt product={activeProduct} categoryName={categoryName} />
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-2 pt-2 max-w-full overflow-x-auto no-scrollbar">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-10 h-10 rounded-lg bg-store-card p-1 border-2 transition-all duration-300 ease-rafiq flex-shrink-0 cursor-pointer ${
                      idx === activeImageIndex
                        ? 'border-store-primary scale-105'
                        : 'border-store-line opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`${activeProduct.name} ${idx + 1}`} className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}

            {hasDiscount && (
              <span className="absolute top-3 right-3 bg-rose-600 text-white caption-3 px-2.5 py-1 rounded-lg tabular-nums">
                خصم {discountPercent}%
              </span>
            )}
          </div>

          <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2 flex-wrap sm:pl-36">
                <span className="caption-3 bg-store-card-subtle text-store-muted border border-store-line px-2.5 py-1 rounded-lg">
                  الوحدة: {formatUnitArabic(activeProduct.unit_name)}
                </span>
                {!isOutOfStock ? (
                  <span className="caption-3 bg-store-primary-light text-store-primary px-2.5 py-1 rounded-lg inline-flex items-center gap-1 border border-store-primary/20">
                    <Check className="w-3.5 h-3.5" strokeWidth={1.75} /> متوفر بالمحل
                  </span>
                ) : (
                  <span className="caption-3 bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30 px-2.5 py-1 rounded-lg border">
                    غير متوفر حالياً
                  </span>
                )}
                {isLowStock && (
                  <span className="caption-3 bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30 border px-2.5 py-1 rounded-lg tabular-nums">
                    متبقي {stockUnits} قطع فقط
                  </span>
                )}
                {activeProduct.is_featured === 1 && (
                  <span className="caption-3 bg-store-accent text-store-accent-contrast px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-current" strokeWidth={1.75} /> مميز
                  </span>
                )}
              </div>

              <h2 className="heading-6 sm:heading-5 text-store-text leading-snug">
                {activeProduct.name}
              </h2>

              <div className="flex items-baseline justify-between p-4 rounded-2xl bg-store-primary-light/50 border border-store-primary/15">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-semibold text-store-primary tracking-tight tabular-nums">
                    {pricePounds}
                  </span>
                  <span className="caption-3 text-store-muted">جنيه مصري</span>
                  {hasDiscount && (
                    <span className="text-sm text-store-muted line-through mr-2 tabular-nums">
                      {comparePounds} ج.م
                    </span>
                  )}
                </div>

                {showSavingsBadge && savingsPounds && savingsPounds > 0 && (
                  <span className="bg-store-secondary text-white caption-3 px-2.5 py-1 rounded-lg tabular-nums">
                    وفر {savingsPounds} ج.م
                  </span>
                )}
              </div>

              {activeProduct.description && (
                <div>
                  <h4 className="caption-3 text-store-muted mb-1">تفاصيل الصنف:</h4>
                  <p className="body-6 text-store-text leading-relaxed bg-store-card-subtle p-3.5 rounded-xl border border-store-line">
                    {activeProduct.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-1 caption-4 text-store-muted">
                <span className="flex items-center gap-1.5 p-2.5 rounded-xl bg-store-card-subtle border border-store-line">
                  <ShieldCheck className="w-4 h-4 text-store-primary flex-shrink-0" strokeWidth={1.75} />
                  <span>أصلي بأسعار المحل الرسمية</span>
                </span>
                <span className="flex items-center gap-1.5 p-2.5 rounded-xl bg-store-card-subtle border border-store-line">
                  <Truck className="w-4 h-4 text-store-secondary flex-shrink-0" strokeWidth={1.75} />
                  <span>توصيل سريع لباب بيتك</span>
                </span>
              </div>

              {activeProduct.barcode && (
                <div className="caption-4 text-store-muted flex items-center gap-1 font-mono">
                  <Barcode className="w-4 h-4" strokeWidth={1.75} />
                  <span>باركود: {activeProduct.barcode}</span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-store-line">
              {quantityInCart > 0 ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 h-12 bg-store-card-subtle text-store-text rounded-xl px-1.5 border border-store-line shrink-0">
                    <button
                      type="button"
                      onClick={() => onRemoveFromCart(activeProduct.id)}
                      className="w-9 h-9 flex items-center justify-center rounded-lg bg-store-card hover:bg-store-primary-light/40 text-store-text btn-spring border border-store-line cursor-pointer"
                      title="تقليل الكمية"
                      aria-label="تقليل الكمية"
                    >
                      <Minus className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                    <div className="px-2 text-center min-w-[2.5rem]">
                      <span className="font-semibold text-sm text-store-text tabular-nums leading-none block">
                        {quantityInCart}
                      </span>
                      <span className="caption-5 text-store-muted block mt-0.5 leading-none">
                        {formatUnitArabic(activeProduct.unit_name)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddToCart(activeProduct)}
                      className="w-9 h-9 flex items-center justify-center rounded-lg bg-store-primary text-store-primary-contrast hover:bg-store-primary-hover btn-spring cursor-pointer"
                      title="زيادة الكمية"
                      aria-label="زيادة الكمية"
                    >
                      <Plus className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onOpenCart) onOpenCart();
                    }}
                    className="flex-1 h-12 flex items-center justify-center gap-2 bg-store-primary hover:bg-store-primary-hover text-store-primary-contrast px-4 rounded-xl button-md btn-spring whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} />
                    <span>عرض السلة</span>
                    <ArrowLeft className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onAddToCart(activeProduct)}
                  disabled={isOutOfStock}
                  className="w-full flex items-center justify-center gap-2 bg-store-primary hover:bg-store-primary-hover disabled:opacity-50 text-store-primary-contrast py-3 px-4 rounded-xl button-md btn-spring cursor-pointer"
                >
                  <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
                  <span>{isOutOfStock ? 'الصنف غير متوفر حالياً' : 'إضافة إلى السلة'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
