import React, { useState } from 'react';
import type { Store } from '../types';
import {
  HelpCircle,
  Truck,
  ShieldCheck,
  CreditCard,
  Clock,
  RefreshCw,
  Search,
  ChevronDown,
  X,
} from 'lucide-react';

interface Props {
  store: Store;
  onOpenTracker: () => void;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

export const StoreFaqSection: React.FC<Props> = ({ store, onOpenTracker }) => {
  const [filterQuery, setFilterQuery] = useState('');
  // First trust question opens by default for instant scannability; multi-open keeps previous answers visible
  const [openIds, setOpenIds] = useState<string[]>(['prices']);

  const storeDisplayName = store.name?.trim() || 'المتجر';

  const faqs: FaqItem[] = [
    {
      id: 'prices',
      question: 'هل أسعار المتجر الإلكتروني مطابقة لأسعار المحل؟',
      answer: `نعم، كافة الأسعار والعروض في ${storeDisplayName} متزامنة لحظياً مع كاشير المحل الرسمي دون أي عمولات أو زيادات إضافية على الأصناف.`,
      icon: ShieldCheck,
    },
    {
      id: 'delivery',
      question: 'كم يستغرق تجهيز وتوصيل الطلب؟',
      answer:
        'يتم مراجعة الطلب وتجهيزه من أرفف المحل فور تأكيده، ويصلك عبر مندوب التوصيل خلال 45 إلى 60 دقيقة حسب منطقتك، أو يمكنك استلامه مباشرة من الفرع.',
      icon: Truck,
    },
    {
      id: 'payment',
      question: 'ما هي طرق الدفع المتاحة عند الطلب؟',
      answer:
        'يمكنك الدفع نقداً عند الاستلام، أو الدفع إلكترونياً عبر إنستاباي ومحافظ المحمول مع إمكانية إرفاق صورة إيصال التحويل لسرعة المراجعة.',
      icon: CreditCard,
    },
    {
      id: 'inspection',
      question: 'هل يحق لي مراجعة الأصناف قبل الدفع والاستلام؟',
      answer:
        'بالتأكيد. نضمن لك حق معاينة طلبك ومطابقة الفاتورة والأصناف مع المندوب قبل إتمام الاستلام، وفي حال وجود أي ملاحظة يتم معالجتها فوراً.',
      icon: RefreshCw,
    },
    {
      id: 'tracking',
      question: 'كيف أتابع حالة طلبي بعد إرساله؟',
      answer:
        'بعد تأكيد الطلب يظهر لك رقم الطلب الخاص بك، ويمكنك متابعة مراحله لحظة بلحظة من صفحة تتبع الطلب باستخدام رقم الطلب ورقم الموبايل.',
      icon: Clock,
    },
    {
      id: 'stock',
      question: 'ماذا يحدث إذا نفد صنف من المخزون أثناء التجهيز؟',
      answer:
        'يعرض المتجر الكميات المتوفرة فعلياً في المخزن، وإذا طرأ أي تغيير طارئ يتواصل معك فريق المحل فوراً قبل الشحن لاقتراح بديل مناسب أو تعديل الفاتورة.',
      icon: HelpCircle,
    },
  ];

  const normalizedQuery = filterQuery.trim().toLowerCase();
  const visibleFaqs = normalizedQuery
    ? faqs.filter(
        f =>
          f.question.toLowerCase().includes(normalizedQuery) ||
          f.answer.toLowerCase().includes(normalizedQuery)
      )
    : faqs;

  const isSearching = Boolean(normalizedQuery);
  const allOpen =
    visibleFaqs.length > 0 && visibleFaqs.every(item => openIds.includes(item.id));

  const toggleItem = (id: string) => {
    setOpenIds(prev => (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]));
  };

  const handleToggleAll = () => {
    if (allOpen) {
      setOpenIds([]);
    } else {
      setOpenIds(faqs.map(item => item.id));
    }
  };

  return (
    <section
      id="store-faq"
      aria-label="الأسئلة الشائعة وضمانات الشراء"
      className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 my-8 sm:my-12"
    >
      <div className="bg-store-card rounded-3xl border border-store-line p-5 sm:p-8">
        {/* Asymmetric 2-Column Editorial Split on Desktop, Compact Progressive Disclosure on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Right Context & Controls Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="space-y-2">
              <span className="caption-3 text-store-primary bg-store-primary-light px-3 py-1 rounded-full inline-block">
                إجابات واضحة قبل الطلب
              </span>
              <h2 className="text-xl sm:text-3xl font-semibold text-store-text leading-snug">
                الأسئلة الشائعة وضمانات الشراء
              </h2>
              <p className="body-5 text-store-muted leading-relaxed">
                كل ما تحتاج معرفته حول الأسعار، مواعيد التوصيل، طرق السداد، وحق المعاينة عند الاستلام.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search
                className="w-4 h-4 text-store-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={filterQuery}
                onChange={e => setFilterQuery(e.target.value)}
                placeholder="ابحث في الأسئلة (مثال: توصيل، دفع)..."
                className="w-full pr-9 pl-9 py-2.5 rounded-xl border border-store-line bg-store-card-subtle text-sm text-store-text placeholder:text-store-muted focus:bg-store-card focus:border-store-primary/50 focus:outline-none transition-colors duration-300 ease-rafiq"
                aria-label="البحث في الأسئلة الشائعة"
              />
              {filterQuery && (
                <button
                  type="button"
                  onClick={() => setFilterQuery('')}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-store-muted hover:text-store-text hover:bg-store-line/40 transition-colors duration-200 cursor-pointer"
                  aria-label="مسح بحث الأسئلة"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              )}
            </div>

            {/* Action Row */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenTracker}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-store-primary-light hover:bg-store-primary text-store-primary hover:text-store-primary-contrast button-sm btn-spring border border-store-primary/20 cursor-pointer whitespace-nowrap"
              >
                <Clock className="w-4 h-4" strokeWidth={1.75} />
                <span>تتبع طلب حالي</span>
              </button>

              {!isSearching && visibleFaqs.length > 1 && (
                <button
                  type="button"
                  onClick={handleToggleAll}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-store-line bg-store-card-subtle hover:bg-store-card text-store-muted hover:text-store-text button-sm transition-colors duration-300 ease-rafiq cursor-pointer whitespace-nowrap"
                >
                  <span>{allOpen ? 'طي الكل' : 'عرض كل الإجابات'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Left Progressive Disclosure Questions Column */}
          <div className="lg:col-span-7">
            {visibleFaqs.length === 0 ? (
              <div className="py-10 px-4 text-center rounded-2xl bg-store-card-subtle border border-store-line/80 text-store-muted">
                <p className="body-4 text-store-text">لا توجد أسئلة مطابقة لبحثك</p>
                <button
                  type="button"
                  onClick={() => setFilterQuery('')}
                  className="mt-2 button-sm text-store-primary hover:underline cursor-pointer"
                >
                  عرض كافة الأسئلة
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {visibleFaqs.map(item => {
                  const Icon = item.icon;
                  const isExpanded = isSearching || openIds.includes(item.id);
                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl border transition-colors duration-300 ease-rafiq ${
                        isExpanded
                          ? 'bg-store-card border-store-primary/35 shadow-sm'
                          : 'bg-store-card-subtle border-store-line/80 hover:border-store-line'
                      }`}
                    >
                      <h3>
                        <button
                          type="button"
                          onClick={() => toggleItem(item.id)}
                          aria-expanded={isExpanded}
                          aria-controls={`faq-panel-${item.id}`}
                          className="w-full p-3.5 sm:p-4 flex items-center justify-between gap-3 text-right cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-store-primary/50 rounded-2xl"
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 transition-colors duration-300 ease-rafiq ${
                                isExpanded
                                  ? 'bg-store-primary text-store-primary-contrast border-store-primary'
                                  : 'bg-store-card text-store-primary border-store-line'
                              }`}
                            >
                              <Icon className="w-4 h-4" strokeWidth={1.75} />
                            </span>
                            <span className="title-4 font-semibold text-store-text leading-snug">
                              {item.question}
                            </span>
                          </span>

                          <ChevronDown
                            className={`w-4 h-4 text-store-muted flex-shrink-0 transition-transform duration-300 ease-rafiq ${
                              isExpanded ? 'rotate-180 text-store-primary' : ''
                            }`}
                            strokeWidth={1.75}
                          />
                        </button>
                      </h3>

                      <div
                        id={`faq-panel-${item.id}`}
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-rafiq ${
                          isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="px-4 pb-4 pr-14 sm:pr-16 body-5 text-store-muted leading-relaxed">
                            {item.answer}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
