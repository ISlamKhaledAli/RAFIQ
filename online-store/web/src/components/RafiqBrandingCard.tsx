import React from 'react';
import { BadgeCheck, MessageSquare, ArrowLeft, Monitor, Smartphone, CheckCircle2 } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface Props {
  variant?: 'mobile-feed' | 'sidebar' | 'footer-banner';
  supportPhone?: string;
}

export const RafiqBrandingCard: React.FC<Props> = ({
  variant = 'mobile-feed',
  supportPhone = '01097782965',
}) => {
  const whatsappUrl = buildWhatsAppUrl(
    supportPhone || '01097782965',
    'السلام عليكم م. إسلام، أرغب في الاستفسار وتجربة برنامج كاشير رفيق والمتجر الإلكتروني لمحلي التجاري.'
  );

  // 1. Sidebar Variant
  if (variant === 'sidebar') {
    return (
      <div className="rounded-2xl p-4 bg-store-card text-store-text border border-store-line space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-store-card-subtle border border-store-line flex items-center justify-center p-1.5 flex-shrink-0">
            <img src="/rafiq_logo.png" alt="برنامج كاشير رفيق" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <h4 className="caption-3 text-store-text flex items-center gap-1 truncate">
              <span>برنامج رفيق لنقاط البيع</span>
              <BadgeCheck className="w-4 h-4 text-store-primary flex-shrink-0" strokeWidth={1.75} />
            </h4>
            <span className="caption-5 text-store-secondary font-medium block truncate">كاشير محلك ومتجرك الأونلاين</span>
          </div>
        </div>

        <p className="caption-5 text-store-muted leading-relaxed">
          امتلك كاشير أوفلاين سريع بدون إنترنت، ومعاه متجر إلكتروني لعملائك يستقبل طلبات التوصيل والواتساب.
        </p>

        <div className="space-y-1.5 caption-5 text-store-text">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-store-primary flex-shrink-0" strokeWidth={1.75} />
            <span>طباعة فواتير وسندات سريعة بدقة</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-store-primary flex-shrink-0" strokeWidth={1.75} />
            <span>إدارة المخزون بالباركود وحساب الأرباح</span>
          </div>
        </div>

        <div className="space-y-2">
          <a
            href="/"
            className="w-full flex items-center justify-center gap-1.5 bg-store-primary-light hover:bg-store-primary text-store-primary hover:text-store-primary-contrast py-2 px-3 rounded-xl button-xsm border border-store-primary/20 btn-spring"
          >
            <Monitor className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>تعرف على برنامج رفيق POS</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-1.5 bg-store-primary hover:bg-store-primary-hover text-white py-2.5 px-3 rounded-xl button-xsm btn-spring"
          >
            <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>اطلب نسختك لمحلك</span>
          </a>
        </div>

        <div className="text-center pt-1 caption-5 text-store-muted">
          م. إسلام خالد · <span dir="ltr">01097782965</span>
        </div>
      </div>
    );
  }

  // 2. Footer Banner Variant (Flat Surface, Nested Radius: rounded-2xl 16px, p-6 24px -> inner rounded-lg 8px)
  if (variant === 'footer-banner') {
    return (
      <div
        className="rounded-2xl p-6 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 my-6 text-right transition-colors duration-500 ease-rafiq"
        style={{ backgroundColor: 'var(--store-footer-card, #082E24)' }}
      >
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center p-2 flex-shrink-0">
            <img src="/rafiq_logo.png" alt="برنامج كاشير رفيق" className="w-full h-full object-contain" />
          </div>
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="caption-3 bg-emerald-500/20 text-emerald-200 border border-emerald-400/25 px-2.5 py-0.5 rounded-md">
                البرنامج المعتمد لأصحاب المحلات
              </span>
              <h3 className="title-3 font-semibold text-white">
                برنامج رفيق لإدارة نقاط البيع والمتاجر بالتجزئة
              </h3>
            </div>
            <p className="caption-2 text-slate-300 max-w-2xl leading-relaxed">
              كاشير سطح مكتب أوفلاين يعمل بدون إنترنت على أجهزة ويندوز، مع متجر إلكتروني سحابي لاستقبال طلبات العملاء دليفري وعلى الواتساب بنفس أسعار المحل.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2 flex-shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-3.5 py-2.5 rounded-xl button-sm btn-spring"
            >
              <Monitor className="w-4 h-4 text-emerald-300" strokeWidth={1.75} />
              <span>تعرّف على رفيق POS</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl button-sm btn-spring"
            >
              <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
              <span>طلب البرنامج أو تجربة مجانية</span>
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            </a>
          </div>
          <span className="caption-4 text-slate-300">
            م. إسلام خالد · <strong className="text-emerald-300 font-mono" dir="ltr">01097782965</strong>
          </span>
        </div>
      </div>
    );
  }

  // 3. Mobile Feed Variant (Flat Surface, Zero Blur Orbs)
  return (
    <div className="sm:hidden px-3 w-full my-6">
      <div
        className="relative rounded-2xl overflow-hidden border border-white/10 text-white p-5 space-y-4"
        style={{ backgroundColor: 'var(--store-footer-card, #082E24)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center p-1.5 flex-shrink-0">
              <img src="/rafiq_logo.png" alt="برنامج كاشير رفيق" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <h4 className="caption-3 text-white flex items-center gap-1 truncate">
                <span>برنامج رفيق لنقاط البيع</span>
                <BadgeCheck className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" strokeWidth={1.75} />
              </h4>
              <span className="caption-5 text-emerald-200 block truncate">كاشير لمحلك ومتجر أونلاين لعملائك</span>
            </div>
          </div>

          <span className="caption-4 bg-white/10 text-slate-200 px-2.5 py-1 rounded-lg border border-white/10 flex-shrink-0">
            2026
          </span>
        </div>

        <div className="space-y-1">
          <h3 className="title-4 font-semibold text-white leading-snug">
            هل تدير محلاً وتريد مضاعفة مبيعاتك؟
          </h3>
          <p className="caption-5 text-slate-300 leading-relaxed">
            امتلك نظام كاشير سريع يعمل بدون إنترنت، ومعه متجر إلكتروني يستقبل طلبات عملائك بأسعار المحل الرسمية.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 caption-4 text-white">
          <div className="flex items-center gap-2 bg-white/10 p-2.5 rounded-lg border border-white/15">
            <Monitor className="w-4 h-4 text-emerald-300 flex-shrink-0" strokeWidth={1.75} />
            <span>كاشير أوفلاين</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 p-2.5 rounded-lg border border-white/15">
            <Smartphone className="w-4 h-4 text-emerald-300 flex-shrink-0" strokeWidth={1.75} />
            <span>متجر أونلاين</span>
          </div>
        </div>

        <div className="space-y-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-3 px-4 rounded-xl button-sm btn-spring"
          >
            <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
            <span>تواصل لطلب وتجربة النظام لمحلك</span>
            <ArrowLeft className="w-4 h-4 mr-auto" strokeWidth={1.75} />
          </a>
          <a
            href="/"
            className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white border border-white/20 py-2.5 px-4 rounded-xl button-xsm btn-spring"
          >
            <Monitor className="w-3.5 h-3.5 text-emerald-300" strokeWidth={1.75} />
            <span>استعرض نظام الكاشير والمزايا</span>
          </a>
        </div>

        <div className="text-center pt-2 border-t border-white/10 space-y-0.5">
          <div className="caption-5 text-slate-300">
            تطوير: <strong className="text-white">رفيق للأنظمة والحلول البرمجية</strong>
          </div>
          <div className="caption-4 text-emerald-300" dir="ltr">
            م. إسلام خالد · 01097782965
          </div>
        </div>
      </div>
    </div>
  );
};
