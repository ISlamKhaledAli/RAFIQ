import React, { useEffect } from 'react';
import { X, ShieldCheck, FileText } from 'lucide-react';
import { useModalAnimation } from '../hooks/useModalAnimation';

export type LegalDocType = 'privacy' | 'terms' | null;

interface Props {
  docType: LegalDocType;
  storeName: string;
  onClose: () => void;
}

export const LegalModal: React.FC<Props> = ({ docType, storeName, onClose }) => {
  const isOpen = docType !== null;
  const { mounted, visible } = useModalAnimation(isOpen, 260);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!mounted || !docType) return null;

  const isPrivacy = docType === 'privacy';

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
        aria-labelledby="legal-modal-title"
        onClick={e => e.stopPropagation()}
        className={`relative w-full max-w-xl bg-store-card rounded-t-3xl sm:rounded-3xl border border-store-line shadow-2xl overflow-hidden flex flex-col max-h-[88vh] transition-[transform,opacity] duration-300 ease-rafiq ${
          visible ? 'translate-y-0 sm:scale-100 opacity-100' : 'translate-y-full sm:translate-y-4 sm:scale-95 opacity-0'
        }`}
      >
        <div className="p-4 sm:p-5 border-b border-store-line bg-store-card-subtle flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-store-primary-light text-store-primary flex items-center justify-center">
              {isPrivacy ? (
                <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
              ) : (
                <FileText className="w-5 h-5" strokeWidth={1.75} />
              )}
            </span>
            <h2 id="legal-modal-title" className="title-2 font-semibold text-store-text">
              {isPrivacy ? 'سياسة الخصوصية وحماية البيانات' : 'شروط الاستخدام والطلب'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-store-line/60 text-store-muted hover:text-store-text transition-colors duration-300 ease-rafiq cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-right">
          {isPrivacy ? (
            <>
              <p className="body-5 text-store-text leading-relaxed">
                يلتزم {storeName} عبر منصة رفيق بحماية خصوصية بياناتك الشخصية وعدم مشاركتها مع أي طرف ثالث خارج نطاق تجهيز وتوصيل طلباتك.
              </p>
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-store-card-subtle border border-store-line">
                  <h3 className="title-5 font-semibold text-store-text mb-1">1. البيانات التي نجمعها</h3>
                  <p className="body-6 text-store-muted">
                    الاسم، رقم الهاتف، وعنوان التوصيل أو الموقع الجغرافي الاختياري، وتُستخدم حصرياً للتواصل معك وتسليم الطلب بدقة.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-store-card-subtle border border-store-line">
                  <h3 className="title-5 font-semibold text-store-text mb-1">2. الحفظ المحلي على جهازك</h3>
                  <p className="body-6 text-store-muted">
                    يتم حفظ سلة المشتريات وبيانات العنوان محلياً في متصفحك لتسريع طلباتك القادمة، ويمكنك مسحها في أي وقت بضغطة زر من نموذج إتمام الطلب.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-store-card-subtle border border-store-line">
                  <h3 className="title-5 font-semibold text-store-text mb-1">3. إيصالات الدفع الإلكتروني</h3>
                  <p className="body-6 text-store-muted">
                    صور إيصالات التحويل عبر إنستاباي أو المحافظ الذكية تُستخدم فقط لمطابقة السداد داخل نظام المحل ولا تُنشر لأي جهة أخرى.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="body-5 text-store-text leading-relaxed">
                باستخدامك لمتجر {storeName} الإلكتروني، فإنك توافق على الضوابط التالية لضمان تجربة شراء واضحة وعادلة للطرفين.
              </p>
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-store-card-subtle border border-store-line">
                  <h3 className="title-5 font-semibold text-store-text mb-1">1. الأسعار والتوافر</h3>
                  <p className="body-6 text-store-muted">
                    تُعرض الأسعار بالجنيه المصري مطابقةً لأسعار المحل وقت الطلب، ويتم التحقق الفوري من توفر الكميات عند إرسال الطلب.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-store-card-subtle border border-store-line">
                  <h3 className="title-5 font-semibold text-store-text mb-1">2. التوصيل والمراجعة</h3>
                  <p className="body-6 text-store-muted">
                    تُحتسب رسوم التوصيل بوضوح وفق المنطقة المختارة قبل التأكيد، ويحق للمشتري مراجعة الأصناف عند الاستلام قبل السداد النقدي.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-store-card-subtle border border-store-line">
                  <h3 className="title-5 font-semibold text-store-text mb-1">3. الإلغاء والاسترجاع</h3>
                  <p className="body-6 text-store-muted">
                    يمكن تعديل أو إلغاء الطلب بالتواصل المباشر مع المحل قبل خروج المندوب، وتخضع المرتجعات لسياسة الفحص الفوري للمحل.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-4 border-t border-store-line bg-store-card-subtle flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-store-primary hover:bg-store-primary-hover text-store-primary-contrast button-sm btn-spring cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
