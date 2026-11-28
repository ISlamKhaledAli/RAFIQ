import React, { useState, useMemo } from 'react';
import type { CartItem, Store, Product } from '../types';
import { useModalAnimation } from '../hooks/useModalAnimation';
import { useSwipeDownDismiss } from '../hooks/useSwipeDownDismiss';
import { formatUnitArabic } from '../utils/unitFormatter';
import { FreeShippingProgressBar } from './FreeShippingProgressBar';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowLeft,
  Truck,
  Store as StoreIcon,
  Check,
  ChevronDown,
  Sparkles,
  Package,
  MessageSquare,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  store: Store;
  selectedDeliveryZone: string;
  onSelectDeliveryZone: (zone: string) => void;
  deliveryMethod: 'delivery' | 'pickup';
  onSelectDeliveryMethod: (method: 'delivery' | 'pickup') => void;
  onAddToCart: (product: any) => void;
  onRemoveFromCart: (productId: string) => void;
  onClearItem: (productId: string) => void;
  onProceedToCheckout: () => void;
  suggestedProducts?: Product[];
  showFreeShippingBar?: boolean;
  freeShippingThresholdPiasters?: number;
  freeShippingUnlockedText?: string;
  showWhatsAppQuickOrder?: boolean;
  crossSellTitle?: string;
}

export const CartDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  cartItems,
  store,
  selectedDeliveryZone,
  onSelectDeliveryZone,
  deliveryMethod,
  onSelectDeliveryMethod,
  onAddToCart,
  onRemoveFromCart,
  onClearItem,
  onProceedToCheckout,
  suggestedProducts = [],
  showFreeShippingBar = true,
  freeShippingThresholdPiasters = 25000,
  freeShippingUnlockedText,
  showWhatsAppQuickOrder = true,
  crossSellTitle = 'يكتمل طلبك بهذه الأصناف',
}) => {
  const { mounted, visible } = useModalAnimation(isOpen, 300);
  const [isZoneDropdownOpen, setIsZoneDropdownOpen] = useState(false);

  const { dragHandleProps, sheetStyle } = useSwipeDownDismiss({
    onClose,
    threshold: 75,
  });

  let subtotalPiasters = 0;
  cartItems.forEach(item => {
    subtotalPiasters += Math.round(item.product.price_piasters * item.quantity);
  });

  let deliveryFeePiasters = 0;
  if (deliveryMethod === 'delivery' && selectedDeliveryZone && store.delivery_zones) {
    const zone = store.delivery_zones.find(z => z.name === selectedDeliveryZone);
    if (zone) deliveryFeePiasters = Math.round(zone.fee);
  }

  const grandTotalPiasters = subtotalPiasters + deliveryFeePiasters;

  const unaddedSuggestions = useMemo(() => {
    const inCartIds = new Set(cartItems.map(i => i.product.id));
    return suggestedProducts.filter(p => !inCartIds.has(p.id) && p.in_stock && p.stock_quantity > 0).slice(0, 3);
  }, [suggestedProducts, cartItems]);

  const whatsappOrderUrl = useMemo(() => {
    const phone = store.whatsapp || store.phone;
    if (!phone || cartItems.length === 0) return null;
    const lines = [
      `مرحباً ${store.name || ''}، أود تأكيد الطلب التالي:`,
      ...cartItems.map(
        (item, idx) =>
          `${idx + 1}. ${item.product.name} × ${item.quantity} = ${((item.product.price_piasters * item.quantity) / 100).toFixed(2)} ج.م`
      ),
      '---',
      `إجمالي الأصناف: ${(subtotalPiasters / 100).toFixed(2)} ج.م`,
      deliveryMethod === 'delivery'
        ? `طريقة الاستلام: توصيل (منطقة: ${selectedDeliveryZone || 'غير محدد'})`
        : 'طريقة الاستلام: استلام من المحل',
    ];
    return buildWhatsAppUrl(phone, lines.join('\n'));
  }, [store.whatsapp, store.phone, store.name, cartItems, subtotalPiasters, deliveryMethod, selectedDeliveryZone]);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-slate-950/55 transition-opacity duration-300 ease-rafiq ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Drawer Panel */}
      <aside
        aria-label="سلة المشتريات"
        className={`fixed inset-x-0 bottom-0 sm:inset-y-0 sm:right-0 sm:left-auto w-full sm:max-w-md bg-store-drawer-bg rounded-t-3xl sm:rounded-none h-[92dvh] sm:h-full shadow-2xl flex flex-col justify-between border-t sm:border-l sm:border-t-0 border-store-line overflow-hidden transition-transform duration-300 ease-rafiq z-50 ${
          visible ? 'translate-y-0 sm:translate-x-0' : 'translate-y-full sm:translate-x-full'
        }`}
        style={sheetStyle}
      >
        {/* Mobile Swipe Handle */}
        <div
          {...dragHandleProps}
          className="sm:hidden w-full py-2.5 flex items-center justify-center cursor-grab active:cursor-grabbing flex-shrink-0 touch-none"
        >
          <div className="w-12 h-1.5 bg-store-line rounded-full" />
        </div>

        {/* Drawer Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-store-line flex items-center justify-between bg-store-drawer-header flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-store-primary" strokeWidth={1.75} />
            <h2 className="title-2 font-semibold text-store-text">سلة المشتريات</h2>
            <span className="caption-3 bg-store-primary text-store-primary-contrast px-2.5 py-0.5 rounded-full tabular-nums">
              {cartItems.reduce((acc, i) => acc + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-store-line/50 text-store-muted hover:text-store-text transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
            title="إغلاق"
            aria-label="إغلاق السلة"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {cartItems.length > 0 && showFreeShippingBar && (
          <div className="px-4 py-3 bg-store-card border-b border-store-line flex-shrink-0">
            <FreeShippingProgressBar
              currentSubtotalPiasters={subtotalPiasters}
              freeShippingThresholdPiasters={freeShippingThresholdPiasters}
              unlockedMessage={freeShippingUnlockedText}
            />
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-store-card-subtle">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-store-muted">
              <div className="w-16 h-16 rounded-2xl bg-store-primary-light text-store-primary flex items-center justify-center mb-4 border border-store-primary/20">
                <ShoppingBag className="w-8 h-8" strokeWidth={1.75} />
              </div>
              <h3 className="title-3 font-semibold text-store-text">سلة المشتريات فارغة</h3>
              <p className="body-6 mt-1.5 text-store-muted max-w-xs leading-relaxed">
                لم تضف أي أصناف بعد. تصفح منتجات المحل واختر ما يناسبك لإضافته إلى طلبك.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 rounded-xl button-sm bg-store-primary hover:bg-store-primary-hover text-store-primary-contrast btn-spring inline-flex items-center gap-2 cursor-pointer"
              >
                <span>تصفح المنتجات</span>
                <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <>
              {cartItems.map(item => {
                const itemTotal = ((item.product.price_piasters * item.quantity) / 100).toFixed(2);
                return (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-store-card border border-store-line hover:border-store-primary/50 transition-colors duration-300 ease-rafiq"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="title-4 font-semibold text-store-text truncate">
                        {item.product.name}
                      </h4>
                      <div className="caption-5 text-store-muted mt-0.5 tabular-nums">
                        {(item.product.price_piasters / 100).toFixed(2)} ج.م × {item.quantity}{' '}
                        {formatUnitArabic(item.product.unit_name)}
                      </div>
                      <div className="caption-3 text-store-primary mt-1 tabular-nums">
                        {itemTotal} ج.م
                      </div>
                    </div>

                    <div className="flex items-center bg-store-card-subtle rounded-xl p-1 border border-store-line">
                      <button
                        type="button"
                        onClick={() => onRemoveFromCart(item.product.id)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-store-card text-store-text hover:bg-rose-50 hover:text-rose-600 transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
                        title="تقليل"
                        aria-label="تقليل الكمية"
                      >
                        <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                      <span className="w-7 text-center font-semibold text-xs text-store-text tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddToCart(item.product)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-store-primary text-store-primary-contrast hover:bg-store-primary-hover transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
                        title="زيادة"
                        aria-label="زيادة الكمية"
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onClearItem(item.product.id)}
                      className="p-2 text-store-muted hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
                      title="حذف من السلة"
                      aria-label="حذف الصنف"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>
                );
              })}

              {unaddedSuggestions.length > 0 && (
                <div className="pt-3 border-t border-store-line mt-2">
                  <div className="flex items-center gap-1.5 caption-3 text-store-text mb-2">
                    <Sparkles className="w-4 h-4 text-store-primary" strokeWidth={1.75} />
                    <span>{crossSellTitle || 'يكتمل طلبك بهذه الأصناف'}</span>
                  </div>
                  <div className="space-y-2">
                    {unaddedSuggestions.map(sp => {
                      const price = (sp.price_piasters / 100).toFixed(2);
                      return (
                        <div
                          key={sp.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-store-card border border-store-line hover:border-store-primary/40 transition-colors duration-300 ease-rafiq"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-store-card-subtle border border-store-line p-1 flex-shrink-0 flex items-center justify-center">
                              {sp.image_urls && sp.image_urls[0] ? (
                                <img src={sp.image_urls[0]} alt={sp.name} className="w-full h-full object-contain" />
                              ) : (
                                <Package className="w-4 h-4 text-store-muted" strokeWidth={1.75} />
                              )}
                            </div>
                            <div className="min-w-0">
                              <h6 className="caption-3 text-store-text truncate">{sp.name}</h6>
                              <span className="caption-4 text-store-primary tabular-nums">{price} ج.م</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAddToCart(sp)}
                            className="inline-flex items-center gap-1 bg-store-primary hover:bg-store-primary-hover text-store-primary-contrast button-xsm px-2.5 py-1.5 rounded-lg btn-spring flex-shrink-0 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>أضف</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {cartItems.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-store-line bg-store-card space-y-3.5 flex-shrink-0">
            {/* Delivery Method Tabs */}
            <div className="flex bg-store-card-subtle p-1 rounded-2xl border border-store-line">
              <button
                type="button"
                onClick={() => onSelectDeliveryMethod('delivery')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl button-xsm btn-spring cursor-pointer ${
                  deliveryMethod === 'delivery'
                    ? 'bg-store-primary text-store-primary-contrast shadow-sm'
                    : 'text-store-muted hover:text-store-text'
                }`}
              >
                <Truck className="w-4 h-4" strokeWidth={1.75} />
                <span>توصيل للمنزل</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectDeliveryMethod('pickup')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl button-xsm btn-spring cursor-pointer ${
                  deliveryMethod === 'pickup'
                    ? 'bg-store-primary text-store-primary-contrast shadow-sm'
                    : 'text-store-muted hover:text-store-text'
                }`}
              >
                <StoreIcon className="w-4 h-4" strokeWidth={1.75} />
                <span>استلام من المحل</span>
              </button>
            </div>

            {/* Delivery Zone Selector */}
            {deliveryMethod === 'delivery' && store.delivery_zones && store.delivery_zones.length > 0 && (
              <div className="relative">
                <label className="block caption-4 text-store-muted mb-1">
                  اختر منطقة التوصيل لحساب الرسوم:
                </label>
                <button
                  type="button"
                  onClick={() => setIsZoneDropdownOpen(!isZoneDropdownOpen)}
                  className="w-full caption-3 p-2.5 rounded-xl border border-store-line bg-store-card hover:border-store-primary text-right flex items-center justify-between transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-store-text font-semibold">
                      {selectedDeliveryZone
                        ? store.delivery_zones.find(z => z.name === selectedDeliveryZone)?.name || selectedDeliveryZone
                        : 'اختر منطقة التوصيل...'}
                    </span>
                    {selectedDeliveryZone && (
                      <span className="caption-4 bg-store-primary-light text-store-primary border border-store-primary/20 px-2 py-0.5 rounded-md tabular-nums">
                        {((store.delivery_zones.find(z => z.name === selectedDeliveryZone)?.fee || 0) / 100).toFixed(2)} ج.م
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    strokeWidth={1.75}
                    className={`w-4 h-4 text-store-muted motion-chevron ${
                      isZoneDropdownOpen ? 'rotate-180 text-store-primary' : ''
                    }`}
                  />
                </button>

                {isZoneDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setIsZoneDropdownOpen(false)} />
                    <div className="absolute bottom-full left-0 right-0 mb-2 z-40 bg-store-card rounded-2xl border border-store-line shadow-2xl overflow-hidden divide-y divide-store-line/60 max-h-56 overflow-y-auto motion-popup">
                      {store.delivery_zones.map(z => {
                        const isSelected = selectedDeliveryZone === z.name;
                        return (
                          <button
                            key={z.name}
                            type="button"
                            onClick={() => {
                              onSelectDeliveryZone(z.name);
                              setIsZoneDropdownOpen(false);
                            }}
                            className={`w-full p-3 caption-3 flex items-center justify-between cursor-pointer transition-colors duration-300 ease-rafiq ${
                              isSelected
                                ? 'bg-store-primary-light text-store-primary'
                                : 'hover:bg-store-card-subtle text-store-text'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {isSelected ? (
                                <Check className="w-4 h-4 text-store-primary flex-shrink-0" strokeWidth={1.75} />
                              ) : (
                                <span className="w-4 h-4 rounded-full border border-store-line flex-shrink-0" />
                              )}
                              <span>{z.name}</span>
                            </div>
                            <span className="caption-3 text-store-text tabular-nums">
                              {(z.fee / 100).toFixed(2)} ج.م
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Price Summary */}
            <div className="space-y-1.5 caption-2 text-store-muted pt-2 border-t border-store-line">
              <div className="flex justify-between">
                <span>حساب الأصناف:</span>
                <span className="font-semibold text-store-text tabular-nums">
                  {(subtotalPiasters / 100).toFixed(2)} ج.م
                </span>
              </div>
              {deliveryMethod === 'delivery' && (
                <div className="flex justify-between">
                  <span>رسوم التوصيل ({selectedDeliveryZone || 'عادي'}):</span>
                  <span className="font-semibold text-store-text tabular-nums">
                    {(deliveryFeePiasters / 100).toFixed(2)} ج.م
                  </span>
                </div>
              )}
              <div className="flex justify-between items-baseline text-base font-semibold text-store-text pt-2 border-t border-store-line">
                <span>إجمالي الطلب:</span>
                <span className="text-xl font-semibold text-store-primary tabular-nums">
                  {(grandTotalPiasters / 100).toFixed(2)} ج.م
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={onProceedToCheckout}
                disabled={cartItems.length === 0}
                className="w-full flex items-center justify-center gap-2 bg-store-primary hover:bg-store-primary-hover disabled:opacity-50 text-store-primary-contrast py-3 px-4 rounded-xl button-md btn-spring cursor-pointer"
              >
                <span>تأكيد وإتمام الطلب</span>
                <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              </button>

              {showWhatsAppQuickOrder && whatsappOrderUrl && (
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-store-secondary hover:bg-store-secondary-hover text-store-secondary-contrast py-2.5 px-4 rounded-xl button-sm btn-spring"
                >
                  <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
                  <span>طلب سريع عبر واتساب</span>
                </a>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
