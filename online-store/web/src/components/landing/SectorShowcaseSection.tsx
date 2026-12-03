import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Keyboard } from 'lucide-react';
import { SECTORS_DATA } from './landingData';
import { useRafiq3D } from './RafiqScroll3DStage';

export const SectorShowcaseSection: React.FC = () => {
  const {
    webglActive,
    sectorWellRef,
    activeScreenId,
    setActiveScreenId,
    bindDragSurface,
  } = useRafiq3D();

  const activeSector = SECTORS_DATA.find(s => s.id === activeScreenId) || SECTORS_DATA[0];

  return (
    <section
      id="sectors"
      aria-label="القطاعات والأنشطة المدعومة في رفيق"
      className="scroll-mt-20 sm:scroll-mt-24 bg-[#061A14] text-[#EDF4F1] py-12 sm:py-20 border-b border-[#5FBFA2]/15"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
        {/* Header & Animated LayoutId Tab Rail */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
          <div className="max-w-2xl space-y-2 sm:space-y-3">
            <h2 className="text-2xl sm:text-5xl font-semibold text-white leading-snug sm:leading-[1.35] tracking-tight">
              كل محل وليه نظامه وشاشاته المخصوصة.
            </h2>
            <p className="text-sm sm:text-lg text-[#B5CCC4] leading-relaxed">
              سواء فاتح سوبرماركت، صيدلية، مطعم وكافيه، أو محل ملابس؛ رفيق متفصل على شغل
              محلك من أول يوم.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="اختر النشاط التجاري"
            className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#04110D] border border-[#5FBFA2]/20 overflow-x-auto no-scrollbar max-w-full"
          >
            {SECTORS_DATA.map(sector => {
              const isSelected = sector.id === activeScreenId;
              return (
                <button
                  key={sector.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveScreenId(sector.id, { burst: false })}
                  className={`relative px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    isSelected ? 'text-[#04110D]' : 'text-[#C3D8D0] hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="sector-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#CED46A]"
                    />
                  )}
                  <span className="relative z-10">{sector.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-Column Sector Stage: SOLO 3D Monitor Dock Slot + Concrete Capabilities */}
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          style={{ perspective: '1200px' }}
        >
          {/* Solo 3D POS Monitor Stage Slot (7 cols) */}
          <div className="lg:col-span-7 min-w-0">
            <figure className="rounded-3xl bg-[#04110D] border border-[#5FBFA2]/25 p-2.5 sm:p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
              {webglActive ? (
                <div className="rounded-2xl overflow-hidden bg-[#071A14]/75 border border-[#5FBFA2]/20">
                  <div
                    ref={sectorWellRef}
                    {...bindDragSurface}
                    aria-label={activeSector.imageAlt}
                    className="w-full h-[225px] sm:h-[360px] lg:h-[415px] cursor-grab active:cursor-grabbing select-none touch-pan-y"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 50% 55%, rgba(0, 109, 65, 0.2), transparent 72%)',
                    }}
                  />
                </div>
              ) : (
                <div className="rounded-2xl overflow-hidden bg-[#0E1312] border border-white/10">
                  <img
                    src={activeSector.image}
                    alt={activeSector.imageAlt}
                    width={1280}
                    height={800}
                    loading="eager"
                    className="w-full h-auto block object-cover"
                  />
                </div>
              )}

              <figcaption className="mt-3 px-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9BB6AC]">
                <span>{activeSector.imageAlt}</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#081C16] border border-[#5FBFA2]/25 text-[#5FBFA2] font-medium">
                  <Keyboard className="w-3.5 h-3.5 text-[#CED46A]" strokeWidth={1.75} />
                  <span>{activeSector.shortcutTag}</span>
                </span>
              </figcaption>
            </figure>
          </div>

          {/* Sector Editorial Specs (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeSector.id}-copy`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                <div className="space-y-2.5">
                  <div className="text-sm font-semibold text-[#5FBFA2]">
                    {activeSector.label}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white leading-snug">
                    {activeSector.headline}
                  </h3>
                  <p className="text-base text-[#B5CCC4] leading-relaxed">
                    {activeSector.summary}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#5FBFA2]/15">
                  {activeSector.highlights.map(item => (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#04110D]/75 border border-[#5FBFA2]/15"
                    >
                      <CheckCircle2
                        className="w-5 h-5 text-[#CED46A] flex-shrink-0 mt-0.5"
                        strokeWidth={1.75}
                      />
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-sm sm:text-base font-semibold text-white">
                          {item.title}
                        </div>
                        <p className="text-xs sm:text-sm text-[#9BB6AC] leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
