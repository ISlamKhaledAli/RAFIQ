import React, { useState, Suspense, lazy } from 'react';
import {
  ChevronDown,
  Search,
  X,
  MessageSquare,
  Store,
  SlidersHorizontal,
  ArrowLeft,
  Phone,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { LANDING_FAQS, RAFIQ_SUPPORT_PHONE } from './landingData';
import type { LegalDocType } from '../LegalModal';

const LegalModal = lazy(() =>
  import('../LegalModal').then(m => ({ default: m.LegalModal }))
);

export const LandingFaqSection: React.FC = () => {
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState<string[]>(['offline']);

  const normalized = query.trim().toLowerCase();
  const visibleFaqs = normalized
    ? LANDING_FAQS.filter(
        f =>
          f.question.toLowerCase().includes(normalized) ||
          f.answer.toLowerCase().includes(normalized)
      )
    : LANDING_FAQS;

  const toggleItem = (id: string) => {
    setOpenIds(prev => (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]));
  };

  return (
    <section
      id="faq"
      aria-label="الأسئلة اللي بتدور في بالك قبل ما تبدأ"
      className="scroll-mt-20 sm:scroll-mt-24 bg-[#F4F7F5] text-[#0B1A15] py-12 sm:py-20 border-b border-[#D4DFDA]"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start">
          {/* Right Sticky Context Column (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4 sm:space-y-5">
            <div className="space-y-2 sm:space-y-3">
              <h2 className="text-2xl sm:text-5xl font-semibold text-[#0B1A15] leading-snug sm:leading-[1.35] tracking-tight">
                كل اللي محتاج تعرفه قبل ما تبدأ.
              </h2>
              <p className="text-base text-[#475B54] leading-relaxed">
                إجابات صريحة عن تشغيل الأجهزة القديمة، الطابعات والموازين، وحماية الفواتير
                والمتجر الأونلاين.
              </p>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-[#475B54] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="دوّر في الأسئلة (مثال: نت، طابعة، جهاز قديم)..."
                aria-label="دوّر في الأسئلة الشائعة"
                className="w-full pr-10 pl-10 py-3 rounded-xl border border-[#D4DFDA] bg-[#FCFDFC] text-sm text-[#0B1A15] placeholder:text-[#475B54]/70 focus:border-[#004D3F] transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="امسح البحث"
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#475B54] hover:text-[#0B1A15] cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}
            </div>
          </div>

          {/* Left Questions Accordion Column (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            {visibleFaqs.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#FCFDFC] border border-[#D4DFDA] text-center space-y-2">
                <p className="text-base font-semibold text-[#0B1A15]">
                  ما لقيناش أسئلة بالكلمة دي
                </p>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-sm font-semibold text-[#004D3F] hover:underline cursor-pointer"
                >
                  اعرض كل الأسئلة
                </button>
              </div>
            ) : (
              visibleFaqs.map(item => {
                const isExpanded = Boolean(normalized) || openIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl border transition-colors duration-300 ease-rafiq ${
                      isExpanded
                        ? 'bg-[#FCFDFC] border-[#004D3F]/40 shadow-sm'
                        : 'bg-[#FCFDFC]/80 border-[#D4DFDA] hover:border-[#004D3F]/30'
                    }`}
                  >
                    <h3>
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        aria-expanded={isExpanded}
                        aria-controls={`lp-faq-${item.id}`}
                        className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-right cursor-pointer rounded-2xl"
                      >
                        <span className="text-base font-semibold text-[#0B1A15] leading-snug">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-[#475B54] flex-shrink-0 transition-transform duration-300 ease-rafiq ${
                            isExpanded ? 'rotate-180 text-[#004D3F]' : ''
                          }`}
                          strokeWidth={1.75}
                        />
                      </button>
                    </h3>
                    <div
                      id={`lp-faq-${item.id}`}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-rafiq ${
                        isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="px-4 sm:px-5 pb-5 text-sm sm:text-base text-[#475B54] leading-relaxed">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export const LandingFinalCtaAndFooter: React.FC = () => {
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);

  const whatsappTrialUrl = buildWhatsAppUrl(
    RAFIQ_SUPPORT_PHONE,
    'السلام عليكم م. إسلام، عاوز أبدأ التجربة المجانية لنظام رفيق في محلي.'
  );

  return (
    <>
      {/* Final Conversion Band */}
      <section
        aria-label="ابدأ التجربة المجانية وتواصل معنا"
        className="bg-[#00372D] text-white py-12 sm:py-20 border-b border-[#5FBFA2]/20"
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#04110D] border border-[#5FBFA2]/25 p-5 sm:p-10 lg:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8">
            <div className="max-w-2xl space-y-2.5 sm:space-y-3">
              <span className="inline-block text-xs font-semibold text-[#CED46A]">
                تركيب وتدريب وتشغيل في نفس اليوم
              </span>
              <h2 className="text-2xl sm:text-5xl font-semibold text-white leading-snug sm:leading-[1.35] tracking-tight">
                كبّر محلك بكاشير مضمون ومتجر أونلاين باسمك.
              </h2>
              <p className="text-base sm:text-lg text-[#B5CCC4] leading-relaxed">
                افتح المتجر التجريبي شوفه بنفسك، أو كلمنا دلوقتي نجهزلك التجربة المجانية على
                جهاز محلك في ثواني.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full lg:w-auto flex-shrink-0">
              <a
                href={whatsappTrialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#CED46A] hover:bg-[#DCE17D] text-[#04110D] text-base font-semibold btn-spring whitespace-nowrap"
              >
                <MessageSquare className="w-5 h-5" strokeWidth={2} />
                <span>اطلب تجربتك المجانية</span>
                <ArrowLeft className="w-4 h-4" strokeWidth={2} />
              </a>

              <a
                href="/rafiq"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0B261E] hover:bg-[#11362B] text-white border border-[#5FBFA2]/35 text-base font-semibold btn-spring whitespace-nowrap"
              >
                <Store className="w-5 h-5 text-[#5FBFA2]" strokeWidth={1.75} />
                <span>افتح المتجر التجريبي /rafiq</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Footer */}
      <footer className="bg-[#03110D] text-[#EDF4F1] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0B261E] border border-[#5FBFA2]/25 flex items-center justify-center p-1.5">
                  <img
                    src="/logo_white.png"
                    alt="شعار رفيق"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="text-base font-semibold text-white">
                    رفيق للأنظمة والحلول البرمجية
                  </div>
                  <div className="text-xs text-[#9BB6AC]">تطوير: م. إسلام خالد علي</div>
                </div>
              </div>
              <p className="text-sm text-[#9BB6AC] leading-relaxed max-w-md">
                كاشير سريع يشتغل من غير نت ومتجر إلكتروني مربوط بمحلّك لحظة بلحظة، معمول
                مخصوص للسوبرماركت والصيدليات والمطاعم ومحلات الملابس.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <div className="font-semibold text-white">روابط سريعة</div>
              <div className="flex flex-col gap-2 text-[#9BB6AC]">
                <a
                  href="/rafiq"
                  className="hover:text-[#CED46A] transition-colors inline-flex items-center gap-1.5"
                >
                  <Store className="w-4 h-4 text-[#5FBFA2]" strokeWidth={1.75} />
                  <span>المتجر التجريبي الرسمي</span>
                </a>
                <a
                  href="/rafiq/admin"
                  className="hover:text-[#CED46A] transition-colors inline-flex items-center gap-1.5"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#5FBFA2]" strokeWidth={1.75} />
                  <span>لوحة تحكم التاجر</span>
                </a>
                <a href="#sectors" className="hover:text-[#CED46A] transition-colors">
                  شاشات المحلات والأنشطة
                </a>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-sm">
              <div className="font-semibold text-white">الدعم والمبيعات المباشرة</div>
              <div className="flex flex-col gap-2 text-[#9BB6AC]">
                <a
                  href={`tel:${RAFIQ_SUPPORT_PHONE}`}
                  className="hover:text-white transition-colors inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-[#5FBFA2]" strokeWidth={1.75} />
                  <span dir="ltr" className="font-mono">
                    {RAFIQ_SUPPORT_PHONE}
                  </span>
                </a>
                <a
                  href={whatsappTrialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#CED46A] transition-colors inline-flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-[#CED46A]" strokeWidth={1.75} />
                  <span>كلّم م. إسلام خالد على واتساب</span>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#5FBFA2]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9BB6AC]">
            <span>جميع الحقوق محفوظة لمنظومة رفيق لإدارة المتاجر 2026</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                سياسة الخصوصية
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                شروط الاستخدام
              </button>
            </div>
          </div>
        </div>
      </footer>

      <Suspense fallback={null}>
        <LegalModal
          docType={legalDoc}
          storeName="منصة رفيق"
          onClose={() => setLegalDoc(null)}
        />
      </Suspense>
    </>
  );
};
