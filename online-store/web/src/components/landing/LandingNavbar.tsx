import React, { useEffect, useState } from 'react';
import { Menu, X, Store, SlidersHorizontal, MessageSquare } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { RAFIQ_SUPPORT_PHONE } from './landingData';

const NAV_LINKS = [
  { href: '#sync-lab', label: 'جرّب الربط بنفسك' },
  { href: '#sectors', label: 'شاشات المحلات' },
  { href: '#store-themes', label: 'شكل متجرك' },
  { href: '#why-rafiq', label: 'ضمان شغلك' },
  { href: '#faq', label: 'أسئلة مهمة' },
];

export const LandingNavbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const whatsappTrialUrl = buildWhatsAppUrl(
    RAFIQ_SUPPORT_PHONE,
    'السلام عليكم م. إسلام، شفت صفحة رفيق وعاوز أجرّب برنامج الكاشير والمتجر الإلكتروني لمحلي.'
  );

  return (
    <>
      <div className="sticky top-0 sm:top-3 z-40 px-0 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pointer-events-none">
        <header
          style={{
            backgroundColor: scrolled ? 'rgba(4, 17, 13, 0.94)' : 'rgba(7, 26, 20, 0.88)',
          }}
          className={`pointer-events-auto transition-[background-color,border-color,box-shadow] duration-500 ease-rafiq sm:rounded-2xl border-b sm:border backdrop-blur-xl ${
            scrolled
              ? 'border-[#5FBFA2]/30 shadow-[0_14px_38px_rgba(0,0,0,0.45)]'
              : 'border-[#5FBFA2]/20'
          }`}
        >
          <div className="px-3.5 sm:px-5 h-16 flex items-center justify-between gap-3">
            {/* Brand Wordmark */}
            <a
              href="#top"
              className="flex items-center gap-2.5 min-w-0 flex-shrink-0 group"
              aria-label="رفيق الرئيسية"
            >
              <div className="w-10 h-10 rounded-xl bg-[#0B261E] border border-[#5FBFA2]/25 flex items-center justify-center p-1.5 transition-transform duration-300 ease-rafiq group-hover:scale-[1.03]">
                <img
                  src="/logo_white.png"
                  alt="شعار رفيق"
                  width={28}
                  height={28}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <span className="block text-base font-semibold text-[#EDF4F1] leading-tight whitespace-nowrap">
                  نظام رفيق
                </span>
                <span className="block text-xs text-[#9BB6AC] leading-tight whitespace-nowrap">
                  كاشير محلك ومتجرك الأونلاين
                </span>
              </div>
            </a>

            {/* Desktop Navigation Links */}
            <nav aria-label="التنقل الرئيسي" className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-[#C3D8D0] hover:text-[#FFFFFF] hover:bg-[#5FBFA2]/10 transition-colors duration-300 ease-rafiq whitespace-nowrap"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Desktop & Mobile Action Controls */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <a
                href="/rafiq/admin"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-[#C3D8D0] hover:text-white border border-[#5FBFA2]/20 hover:border-[#5FBFA2]/45 bg-[#081C16] transition-colors duration-300 ease-rafiq whitespace-nowrap"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#5FBFA2]" strokeWidth={1.75} />
                <span>لوحة التاجر</span>
              </a>

              <a
                href="/rafiq"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold bg-[#006D41] hover:bg-[#00814D] text-white border border-[#5FBFA2]/30 btn-spring whitespace-nowrap"
              >
                <Store className="w-4 h-4 text-[#CED46A]" strokeWidth={1.75} />
                <span className="hidden sm:inline">المتجر التجريبي</span>
                <span className="sm:hidden">المتجر</span>
              </a>

              <button
                type="button"
                onClick={() => setMobileOpen(prev => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
                className="lg:hidden w-10 h-10 rounded-xl bg-[#0B261E] border border-[#5FBFA2]/25 text-[#EDF4F1] flex items-center justify-center cursor-pointer transition-colors duration-200 hover:bg-[#11352A]"
              >
                {mobileOpen ? (
                  <X className="w-5 h-5" strokeWidth={1.75} />
                ) : (
                  <Menu className="w-5 h-5" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Full-Height Mobile Glass Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 lg:hidden bg-[#04110D]/95 backdrop-blur-xl flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between border-b border-[#5FBFA2]/20 pb-4">
              <div className="flex items-center gap-2.5">
                <img src="/logo_white.png" alt="رفيق" className="h-8 w-auto object-contain" />
                <span className="text-base font-semibold text-white">نظام رفيق</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="إغلاق القائمة"
                className="w-10 h-10 rounded-xl bg-[#0E2921] border border-[#5FBFA2]/25 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            <nav className="flex flex-col gap-2 my-auto">
              {NAV_LINKS.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.38,
                    delay: Math.min(idx * 0.06, 0.36),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="px-4 py-3.5 rounded-2xl text-lg font-semibold text-[#EDF4F1] bg-[#081C16] border border-[#5FBFA2]/15 hover:border-[#5FBFA2]/40 transition-colors"
                >
                  {link.label}
                </motion.a>
              ))}
            </nav>

            <div className="space-y-3 pt-4 border-t border-[#5FBFA2]/20">
              <a
                href="/rafiq"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#CED46A] text-[#04110D] font-semibold text-base"
              >
                <Store className="w-5 h-5" strokeWidth={1.75} />
                <span>افتح المتجر التجريبي الحي</span>
              </a>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href="/rafiq/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-[#0E2921] border border-[#5FBFA2]/25 text-white text-sm font-semibold"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#5FBFA2]" strokeWidth={1.75} />
                  <span>لوحة التاجر</span>
                </a>
                <a
                  href={whatsappTrialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-[#006D41] text-white text-sm font-semibold"
                >
                  <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
                  <span>واتساب مباشر</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
