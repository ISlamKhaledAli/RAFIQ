import React, { useState } from 'react';
import type { Order } from '../types';
import { useModalAnimation } from '../hooks/useModalAnimation';
import { useSwipeDownDismiss } from '../hooks/useSwipeDownDismiss';
import { X, Search, Clock, Check, AlertTriangle, Package, Loader2 } from 'lucide-react';
import { playStatusPing, triggerOrderVibration } from './admin/audioChime';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  trackOrderApi: (orderNum: string, phone: string) => Promise<Order>;
}

export const OrderTrackerModal: React.FC<Props> = ({ isOpen, onClose, trackOrderApi }) => {
  const { mounted, visible } = useModalAnimation(isOpen, 300);
  const { dragHandleProps, sheetStyle } = useSwipeDownDismiss({
    onClose,
    threshold: 75,
  });

  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);

  if (!mounted) return null;

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber || !phone) {
      setError('يرجى إدخال رقم الطلب ورقم الموبايل');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await trackOrderApi(orderNumber.trim(), phone.trim());
      if (order && order.status !== res.status) {
        playStatusPing();
        triggerOrderVibration('status_change');
      }
      setOrder(res);
    } catch (err: any) {
      setError(err.message || 'لم يتم العثور على الطلب، تأكد من البيانات');
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    { key: 'new', label: 'استلمنا الطلب' },
    { key: 'accepted', label: 'تمت الموافقة' },
    { key: 'preparing', label: 'جاري التجهيز' },
    { key: 'ready', label: 'مع المندوب' },
    { key: 'delivered', label: 'تم التسليم' },
  ];

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'new':
      case 'viewed':
        return 0;
      case 'accepted':
        return 1;
      case 'preparing':
        return 2;
      case 'ready':
        return 3;
      case 'delivered':
        return 4;
      default:
        return 0;
    }
  };

  const currentIdx = order ? getStepIndex(order.status) : 0;
  const isRejected = order?.status === 'rejected' || (order?.status as string) === 'cancelled';

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 transition-opacity duration-300 ease-rafiq ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="تتبع حالة الطلب"
        onClick={e => e.stopPropagation()}
        className={`relative w-full max-w-lg bg-store-card rounded-t-3xl sm:rounded-3xl shadow-2xl border border-store-line overflow-hidden flex flex-col max-h-[92dvh] transition-[transform,opacity] duration-300 ease-rafiq ${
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

        <div className="p-4 sm:p-5 border-b border-store-line flex items-center justify-between bg-store-drawer-header flex-shrink-0">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-store-primary" strokeWidth={1.75} />
            <h2 className="title-2 font-semibold text-store-text">تتبع حالة الطلب</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-store-primary-light/40 text-store-muted hover:text-store-text transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 bottom-safe">
          <form onSubmit={handleTrack} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="tracker-order-number" className="block caption-3 text-store-muted mb-1">رقم الطلب</label>
                <input
                  id="tracker-order-number"
                  name="order_number"
                  type="text"
                  placeholder="مثال: 101"
                  value={orderNumber}
                  onChange={e => setOrderNumber(e.target.value)}
                  className="w-full text-sm p-3 rounded-xl border border-store-line bg-store-card-subtle text-store-text font-semibold text-center"
                />
              </div>
              <div>
                <label htmlFor="tracker-phone" className="block caption-3 text-store-muted mb-1">رقم الموبايل</label>
                <input
                  id="tracker-phone"
                  name="tracker_phone"
                  type="tel"
                  dir="ltr"
                  placeholder="01x xxxx xxxx"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full text-sm p-3 rounded-xl border border-store-line bg-store-card-subtle text-store-text text-right font-semibold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-store-primary hover:bg-store-primary-hover disabled:opacity-50 text-store-primary-contrast py-3 rounded-xl button-md btn-spring cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <>
                  <Search className="w-4 h-4" strokeWidth={1.75} />
                  <span>متابعة حالة الطلب</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="p-3 caption-3 text-rose-800 bg-rose-50 rounded-xl border border-rose-200 text-center">
              {error}
            </div>
          )}

          {order && (
            <div className="space-y-4 pt-3 border-t border-store-line">
              <div className="flex items-center justify-between p-4 bg-store-card-subtle rounded-2xl border border-store-line">
                <div>
                  <h3 className="title-3 font-semibold text-store-text tabular-nums">
                    طلب رقم #{order.order_number}
                  </h3>
                  <div className="caption-4 text-store-muted mt-0.5">{order.customer_name}</div>
                </div>
                <div className="text-left">
                  <div className="text-base font-semibold text-store-primary tabular-nums">
                    {(order.total / 100).toFixed(2)} ج.م
                  </div>
                  <div className="caption-4 text-store-muted">
                    {order.delivery_method === 'delivery' ? 'توصيل للمنزل' : 'استلام من المحل'}
                  </div>
                </div>
              </div>

              {isRejected ? (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" strokeWidth={1.75} />
                  <div>
                    <h4 className="title-4 font-semibold text-rose-900">تم إلغاء الطلب</h4>
                    <p className="caption-4 text-rose-700 mt-0.5">
                      السبب: {order.rejection_reason || 'غير متوفر حالياً بالمخزن'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-store-card-subtle border border-store-line">
                  <div className="flex items-center justify-between relative">
                    <div className="absolute top-3.5 left-2 right-2 h-1 bg-store-line z-0" />
                    <div
                      className="absolute top-3.5 right-2 h-1 bg-store-primary z-0 transition-all duration-500 ease-rafiq"
                      style={{ width: `${(currentIdx / (steps.length - 1)) * 95}%` }}
                    />

                    {steps.map((st, i) => {
                      const isDone = i <= currentIdx;
                      return (
                        <div key={st.key} className="relative z-10 flex flex-col items-center">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors duration-300 ease-rafiq ${
                              isDone
                                ? 'bg-store-primary text-store-primary-contrast ring-4 ring-store-card'
                                : 'bg-store-card text-store-muted border border-store-line'
                            }`}
                          >
                            {isDone ? <Check className="w-3.5 h-3.5" strokeWidth={2} /> : i + 1}
                          </div>
                          <span className={`caption-5 mt-2 ${isDone ? 'text-store-primary font-semibold' : 'text-store-muted'}`}>
                            {st.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {order.items && order.items.length > 0 && (
                <div className="bg-store-card-subtle rounded-2xl p-4 border border-store-line space-y-2">
                  <div className="caption-3 text-store-muted flex items-center gap-1.5">
                    <Package className="w-4 h-4" strokeWidth={1.75} /> الأصناف المطلوبة:
                  </div>
                  {order.items.map((it, idx) => {
                    const displayQty = it.quantity >= 100 ? Number((it.quantity / 1000).toFixed(3)) : it.quantity;
                    return (
                      <div key={idx} className="flex justify-between caption-2 py-1.5 border-b border-store-line last:border-none">
                        <span className="font-medium text-store-text tabular-nums">
                          {it.product_name} × {displayQty}
                        </span>
                        <span className="font-semibold text-store-primary tabular-nums">
                          {(it.line_total / 100).toFixed(2)} ج.م
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
