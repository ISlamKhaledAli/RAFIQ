import React from 'react';
import { useModalAnimation } from '../hooks/useModalAnimation';
import { CheckCircle2, Clock, ShoppingBag, X, ShieldCheck } from 'lucide-react';

interface Props {
  isOpen: boolean;
  orderNumber: number;
  totalPiasters: number;
  storePhone?: string | null;
  storeName: string;
  paymentMethod?: string | null;
  receiptImage?: string | null;
  onClose: () => void;
  onTrackOrder: () => void;
}

export const OrderSuccessModal: React.FC<Props> = ({
  isOpen,
  orderNumber,
  totalPiasters,
  paymentMethod,
  receiptImage,
  onClose,
  onTrackOrder,
}) => {
  const { mounted, visible } = useModalAnimation(isOpen, 300);

  if (!mounted) return null;

  const totalPounds = (totalPiasters / 100).toFixed(2);
  const isOnlinePayment = paymentMethod === 'instapay' || paymentMethod === 'vodafone_cash';
  const paymentTitle =
    paymentMethod === 'instapay'
      ? 'إنستاباي'
      : paymentMethod === 'vodafone_cash'
      ? 'فودافون كاش ومحافظ المحمول'
      : 'كاش عند الاستلام (الدفع نقداً)';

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
        onClick={e => e.stopPropagation()}
        className={`relative w-full max-w-md bg-store-card rounded-t-3xl sm:rounded-3xl shadow-2xl border border-store-line p-6 text-center space-y-4 bottom-safe transition-[transform,opacity] duration-300 ease-rafiq ${
          visible ? 'translate-y-0 sm:scale-100 opacity-100' : 'translate-y-full sm:translate-y-4 sm:scale-95 opacity-0'
        }`}
      >
        <div className="sm:hidden w-12 h-1.5 bg-store-line rounded-full mx-auto my-1 flex-shrink-0" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-xl hover:bg-store-primary-light/40 text-store-muted hover:text-store-text transition-colors duration-300 ease-rafiq btn-spring cursor-pointer"
          aria-label="إغلاق"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-store-primary-light text-store-primary mx-auto flex items-center justify-center border border-store-primary/15">
          <CheckCircle2 className="w-8 h-8" strokeWidth={1.75} />
        </div>

        <div>
          <h2 className="heading-6 text-store-text">تم استلام طلبك بنجاح</h2>
          <p className="caption-2 text-store-muted mt-1">
            وصل طلبك للمحل مباشرة وجاري مراجعته وتجهيزه الآن.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-store-primary-light/50 border border-store-primary/20 space-y-2">
          <div className="caption-4 text-store-muted">رقم الطلب الخاص بك</div>
          <div className="text-3xl font-semibold text-store-primary tracking-wider tabular-nums">
            #{orderNumber}
          </div>
          <div className="caption-3 text-store-text pt-2 border-t border-store-primary/15 flex items-center justify-between">
            <span>إجمالي الطلب:</span>
            <span className="text-store-primary font-semibold tabular-nums">{totalPounds} ج.م</span>
          </div>
        </div>

        <div className="p-3 bg-store-card-subtle rounded-xl border border-store-line caption-2 flex items-center justify-between">
          <span className="text-store-muted">طريقة السداد:</span>
          <span className="font-semibold text-store-text">{paymentTitle}</span>
        </div>

        {isOnlinePayment && (
          <div
            className={`p-4 rounded-2xl border caption-2 space-y-1 text-right ${
              receiptImage
                ? 'bg-store-primary-light/55 border-store-primary/25 text-store-text'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="font-semibold flex items-center gap-1.5">
              <ShieldCheck
                strokeWidth={1.75}
                className={`w-4 h-4 flex-shrink-0 ${
                  receiptImage ? 'text-store-primary' : 'text-amber-700'
                }`}
              />
              <span>
                {receiptImage ? 'تم إرفاق إيصال التحويل بنجاح' : 'مراجعة التحويل الإلكتروني'}
              </span>
            </div>
            <p className={`caption-4 leading-relaxed ${receiptImage ? 'text-store-muted' : 'text-amber-800'}`}>
              {receiptImage
                ? 'وصلت صورة الإيصال مباشرة للوحة المحل والكاشير لمطابقتها وتجهيز طلبك.'
                : 'وصل طلبك للمحل وجاري التحقق من التحويل وتجهيز الطلب، ويمكنك متابعة حالته من هنا.'}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onTrackOrder}
            className="flex items-center justify-center gap-1.5 bg-store-card-subtle hover:bg-store-line border border-store-line text-store-text py-3 rounded-xl button-sm btn-spring cursor-pointer"
          >
            <Clock className="w-4 h-4 text-store-muted" strokeWidth={1.75} />
            <span>متابعة الطلب</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 bg-store-primary hover:bg-store-primary-hover text-store-primary-contrast py-3 rounded-xl button-sm btn-spring cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
            <span>متابعة التسوق</span>
          </button>
        </div>
      </div>
    </div>
  );
};
