import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  MessageSquare,
  Store,
  WifiOff,
  MonitorCheck,
  Layers,
  ShieldCheck,
  RefreshCw,
  Move3d,
  RotateCcw,
  CheckCircle2,
  ScanBarcode,
  UtensilsCrossed,
  Shirt,
  BarChart3,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { HERO_POS_SCREENS, RAFIQ_SUPPORT_PHONE, type SectorSpec } from './landingData';
import { useRafiq3D } from './RafiqScroll3DStage';

const PROOF_ITEMS = [
  { icon: WifiOff, text: 'شغال 100% من غير نت' },
  { icon: MonitorCheck, text: 'شغال على أي كمبيوتر ويندوز' },
  { icon: Layers, text: '11 نشاط تجاري جاهز' },
  { icon: ShieldCheck, text: 'فواتيرك محفوظة لو النور قطع' },
];

const SCREEN_ICONS: Record<
  SectorSpec['id'],
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  supermarket: ScanBarcode,
  pharmacy: ShieldCheck,
  restaurant: UtensilsCrossed,
  clothing: Shirt,
  management: BarChart3,
};

export interface LandingHeroSectionProps {
  revealReady?: boolean;
}

export const LandingHeroSection: React.FC<LandingHeroSectionProps> = ({
  revealReady = true,
}) => {
  const {
    webglActive,
    heroWellRef,
    activeScreenId,
    setActiveScreenId,
    syncPulseCount,
    syncNotice,
    isRotatedAway,
    triggerSyncPulse,
    resetView,
    bindDragSurface,
  } = useRafiq3D();

  const activeScreen =
    HERO_POS_SCREENS.find(s => s.id === activeScreenId) || HERO_POS_SCREENS[0];
  const ActiveScreenIcon = SCREEN_ICONS[activeScreen.id];

  const whatsappUrl = buildWhatsAppUrl(
    RAFIQ_SUPPORT_PHONE,
    'السلام عليكم م. إسلام، عاوز أجرّب برنامج كاشير رفيق والمتجر الإلكتروني لمحلي.'
  );

  return (
    <section
      id="top"
      aria-label="نظرة عامة على برنامج رفيق للكاشير والمتجر الإلكتروني"
      className="relative overflow-hidden bg-[#04110D] text-[#EDF4F1] pt-4 pb-8 sm:pt-10 sm:pb-16 lg:min-h-[calc(100dvh-5.5rem)] flex items-center"
    >
      {/* Subtle Architectural Matrix & Studio Bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: 'radial-gradient(rgba(95, 191, 162, 0.55) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #006D41 0%, transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-0 w-[420px] h-[420px] rounded-full opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, #CED46A 0%, transparent 70%)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-center">
          {/* Right Column: Editorial Value Proposition (5 columns) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={revealReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 space-y-3.5 sm:space-y-5 text-right max-w-[680px]"
          >
            <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#0B261E] border border-[#5FBFA2]/25 text-[11px] sm:text-xs font-semibold text-[#5FBFA2]">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#CED46A]" aria-hidden="true" />
              <span>كاشير محلك ومتجرك الأونلاين في نظام واحد</span>
            </div>

            <h1 className="text-[1.85rem] sm:text-5xl lg:text-[3.2rem] font-semibold leading-[1.3] sm:leading-[1.34] lg:leading-[1.32] tracking-tight text-white">
              كاشير سريع لمحلك بدون نت،
              <br />
              ومتجر أونلاين يبيع 24 ساعة.
            </h1>

            <p className="text-sm sm:text-lg text-[#B5CCC4] leading-relaxed">
              مع رفيق بتخلّص زحمة الكاشير وتظبط حساباتك والمخزن من غير إنترنت، ومعاك متجر
              إلكتروني باسم محلك يستقبل أوردرات الزباين بنفس أسعارك ومن غير أي عمولة.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 pt-0.5 sm:pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-3 sm:py-3.5 rounded-xl bg-[#CED46A] hover:bg-[#DCE17D] text-[#04110D] font-semibold text-sm sm:text-base btn-spring shadow-[0_12px_28px_rgba(206,212,106,0.2)] whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
                <span className="sm:hidden">تجربة مجانية</span>
                <span className="hidden sm:inline">اطلب تجربتك المجانية</span>
                <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" strokeWidth={2} />
              </a>

              <a
                href="/rafiq"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-3 sm:py-3.5 rounded-xl bg-[#0B261E] hover:bg-[#11362B] text-[#EDF4F1] border border-[#5FBFA2]/30 hover:border-[#5FBFA2]/60 font-semibold text-sm sm:text-base btn-spring whitespace-nowrap"
              >
                <Store className="w-4 h-4 text-[#5FBFA2] flex-shrink-0" strokeWidth={1.75} />
                <span className="sm:hidden">المتجر الحي</span>
                <span className="hidden sm:inline">افتح المتجر الحي</span>
              </a>
            </div>

            {/* Grounded Merchant Benefits */}
            <div className="pt-3 sm:pt-4 border-t border-[#5FBFA2]/15 grid grid-cols-2 gap-2 sm:gap-3">
              {PROOF_ITEMS.map(item => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.text}
                    className="flex items-start sm:items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm text-[#C3D8D0]"
                  >
                    <Icon
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#5FBFA2] flex-shrink-0 mt-0.5 sm:mt-0"
                      strokeWidth={1.75}
                    />
                    <span className="leading-snug">{item.text}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Left Column: Hero 3D Stage Card Well (7 columns) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={revealReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.68, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 min-w-0 flex flex-col gap-3"
          >
            <div className="relative rounded-3xl border border-[#5FBFA2]/20 bg-[#071A14]/75 overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
              {/* Interactive Top Control Bar */}
              <div className="relative z-10 px-3.5 sm:px-4 py-2.5 border-b border-[#5FBFA2]/15 bg-[#04110D]/85 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-[#5FBFA2] font-semibold truncate">
                    <ActiveScreenIcon
                      className="w-3.5 h-3.5 text-[#CED46A] flex-shrink-0"
                      strokeWidth={1.75}
                    />
                    <span className="truncate">{activeScreen.badge}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="hidden xl:inline-flex items-center gap-1 text-[#9BB6AC] pl-1">
                    <Move3d className="w-3.5 h-3.5 text-[#5FBFA2]" strokeWidth={1.75} />
                    <span>اسحب بيدك 360°</span>
                  </span>

                  {isRotatedAway && (
                    <button
                      type="button"
                      onClick={resetView}
                      title="رجّع الشاشة للوش"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0B261E] hover:bg-[#11362B] text-[#C3D8D0] border border-[#5FBFA2]/25 text-xs font-semibold cursor-pointer btn-spring"
                    >
                      <RotateCcw className="w-3 h-3 text-[#5FBFA2]" strokeWidth={2} />
                      <span>للوش</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={triggerSyncPulse}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#004D3F] hover:bg-[#006D41] text-white border border-[#5FBFA2]/35 text-xs font-semibold cursor-pointer btn-spring"
                  >
                    <RefreshCw
                      className="w-3 h-3 text-[#CED46A] transition-transform duration-500"
                      style={{ transform: `rotate(${syncPulseCount * 180}deg)` }}
                      strokeWidth={2}
                    />
                    <span className="hidden sm:inline">ابعت تحديث للمتجر</span>
                    <span className="sm:hidden">تحديث حي</span>
                  </button>
                </div>
              </div>

              {/* Tracked Target Slot Well for Fixed 3D Layer (Interactive 360° Grab Surface) */}
              {webglActive ? (
                <div
                  ref={heroWellRef}
                  {...bindDragSurface}
                  aria-label="عرض ثلاثي الأبعاد تفاعلي بزاوية 360 درجة لنظام كاشير رفيق والمتجر الإلكتروني"
                  className="relative w-full h-[225px] sm:h-[365px] lg:h-[420px] cursor-grab active:cursor-grabbing select-none touch-pan-y"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 50% 60%, rgba(0, 109, 65, 0.22), transparent 72%)',
                  }}
                />
              ) : (
                <div className="p-4 sm:p-6 grid grid-cols-12 gap-3 items-center bg-[#061812]">
                  <div className="col-span-8 rounded-xl overflow-hidden border border-[#5FBFA2]/25">
                    <img
                      src={activeScreen.image}
                      alt={activeScreen.label}
                      width={1280}
                      height={800}
                      className="w-full h-auto object-cover"
                    />
                  </div>
                  <div className="col-span-4 rounded-xl overflow-hidden border border-[#5FBFA2]/25">
                    <img
                      src="/showcase/store-mobile.webp"
                      alt="متجر رفيق الرسمي على الموبايل"
                      width={412}
                      height={860}
                      className="w-full h-auto object-cover"
                    />
                  </div>
                </div>
              )}

              {/* Live Sync Event HUD Toast */}
              {syncNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  className="pointer-events-none absolute bottom-3 inset-x-3 sm:inset-x-auto sm:right-3 z-20 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#04110D]/95 border border-[#CED46A]/60 text-xs font-semibold text-[#EDF4F1] shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[#CED46A] flex-shrink-0"
                    strokeWidth={2}
                  />
                  <span>{syncNotice}</span>
                </div>
              )}
            </div>

            {/* Live 3D Monitor Screen Selector Pills */}
            <div
              role="tablist"
              aria-label="تبديل شاشة نظام رفيق داخل العرض ثلاثي الأبعاد"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
            >
              {HERO_POS_SCREENS.map(screen => {
                const isSelected = screen.id === activeScreenId;
                return (
                  <button
                    key={screen.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveScreenId(screen.id, { burst: true })}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors duration-300 ease-rafiq whitespace-nowrap border cursor-pointer btn-spring ${
                      isSelected
                        ? 'bg-[#CED46A] text-[#04110D] border-[#CED46A]'
                        : 'bg-[#081C16] text-[#C3D8D0] border-[#5FBFA2]/20 hover:border-[#5FBFA2]/45 hover:text-white'
                    }`}
                  >
                    {screen.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
