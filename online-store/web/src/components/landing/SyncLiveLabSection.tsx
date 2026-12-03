import React from 'react';
import {
  Barcode,
  RefreshCw,
  ArrowLeft,
  Plus,
  TrendingUp,
  RotateCcw,
  CheckCircle2,
  Receipt,
  Store,
  Smartphone,
} from 'lucide-react';
import { formatSyncEgp } from './syncScreenRenderer';
import { useRafiq3D } from './RafiqScroll3DStage';

export const SyncLiveLabSection: React.FC = () => {
  const {
    webglActive,
    syncStageRef,
    syncPosRef,
    syncPhoneRef,
    syncLabState,
    selectSyncItem,
    sellSyncOne,
    bumpSyncPrice,
    resetSyncLab,
  } = useRafiq3D();

  const { items, selectedId, syncStep, lastEventText } = syncLabState;
  const selectedItem = items.find(i => i.id === selectedId) || items[0];

  return (
    <section
      id="sync-lab"
      aria-label="تجربة الربط اللحظي بين كاشير المحل والمتجر الأونلاين"
      className="scroll-mt-20 sm:scroll-mt-24 bg-[#F4F7F5] text-[#0B1A15] py-10 sm:py-16 border-b border-[#D4DFDA]"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-3 sm:space-y-4">
        {/* Section Head */}
        <div className="max-w-3xl space-y-1 sm:space-y-1.5">
          <h2 className="text-[1.45rem] sm:text-4xl font-semibold text-[#0B1A15] leading-snug sm:leading-[1.3] tracking-tight">
            تبيع من الكاشير، ومتجرك يتحدث لوحده في نفس الثانية.
          </h2>
          <p className="text-xs sm:text-base text-[#475B54] leading-relaxed">
            الشاشتين قدامك بيتحدثوا لايف — اختار صنف من الشريط تحتهم وجرّب تبيع أو تزوّد السعر
            وشوف التغيير لحظياً جوه شاشة الكاشير والموبايل.
          </p>
        </div>

        {/* 1. GIANT UNIFIED 3D OBSIDIAN THEATER (Both Live Reactive 3D Screens Side-by-Side!) */}
        <div
          ref={syncStageRef}
          className="rounded-2xl sm:rounded-3xl bg-[#04110D] text-[#EDF4F1] border border-[#5FBFA2]/25 p-2.5 sm:p-6 shadow-[0_24px_60px_rgba(4,17,13,0.18)] overflow-hidden"
          style={{
            backgroundImage:
              'radial-gradient(rgba(95, 191, 162, 0.16) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 sm:pb-3 sm:mb-3 border-b border-[#5FBFA2]/15 text-[11px] sm:text-xs">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 text-[#C3D8D0] font-semibold min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#CED46A] flex-shrink-0" />
              <span className="sm:hidden truncate">كاشير المحل</span>
              <span className="hidden sm:inline truncate">شاشة كاشير المحل (بدون نت)</span>
            </div>

            <div className="inline-flex items-center gap-1.5 sm:gap-2 text-[#5FBFA2] font-semibold min-w-0">
              <Smartphone className="w-3.5 h-3.5 text-[#CED46A] flex-shrink-0" strokeWidth={1.75} />
              <span className="sm:hidden truncate">المتجر /rafiq</span>
              <span className="hidden sm:inline truncate">متجر الزباين على الموبايل (/rafiq)</span>
            </div>
          </div>

          {/* Side-by-Side 12-Col Dark 3D Stage Grid on Mobile & Desktop */}
          <div className="grid grid-cols-12 gap-2 sm:gap-4 items-center">
            {/* Right Wing: Live POS Monitor Perch */}
            <div
              ref={syncPosRef}
              aria-hidden="true"
              className="col-span-8 lg:col-span-5 h-[195px] sm:h-[290px] lg:h-[365px] rounded-xl sm:rounded-2xl border border-[#5FBFA2]/15 bg-[#061A14]/65 relative"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 55%, rgba(0, 109, 65, 0.22), transparent 72%)',
              }}
            >
              {!webglActive && (
                <div className="p-3 sm:p-4 flex flex-col justify-between h-full text-xs">
                  <div className="font-semibold text-white">{selectedItem.name}</div>
                  <div className="text-base sm:text-lg font-semibold text-[#CED46A]">
                    {formatSyncEgp(selectedItem.pricePiasters)} ج.م · الرصيد {selectedItem.stock}
                  </div>
                </div>
              )}
            </div>

            {/* Center Conduit Air + Compact Live Flow Chips at Bottom (Desktop) */}
            <div className="lg:col-span-2 hidden lg:flex flex-col justify-end h-[365px] pb-1 gap-2">
              {[
                { id: 1, icon: Receipt, label: 'حفظ الفاتورة فوراً' },
                { id: 2, icon: RefreshCw, label: 'تحديث أوتوماتيك' },
                { id: 3, icon: Store, label: 'ظهور فوري للزباين' },
              ].map(step => {
                const Icon = step.icon;
                const active = syncStep >= step.id;
                return (
                  <div
                    key={step.id}
                    className={`px-2.5 py-2 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-200 ${
                      active
                        ? 'bg-[#006D41]/45 border-[#CED46A] text-white'
                        : 'bg-[#081C16]/85 border-[#5FBFA2]/15 text-[#9BB6AC]'
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 flex-shrink-0 ${
                        active ? 'text-[#CED46A]' : 'text-[#5FBFA2]'
                      }`}
                      strokeWidth={1.75}
                    />
                    <span className="leading-snug">{step.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Left Wing: Live Storefront Phone Perch */}
            <div
              ref={syncPhoneRef}
              aria-hidden="true"
              className="col-span-4 lg:col-span-5 h-[195px] sm:h-[290px] lg:h-[365px] rounded-xl sm:rounded-2xl border border-[#5FBFA2]/15 bg-[#061A14]/65 relative"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 55%, rgba(95, 191, 162, 0.2), transparent 72%)',
              }}
            >
              {!webglActive && (
                <img
                  src={selectedItem.thumbUrl}
                  alt={selectedItem.name}
                  className="w-full h-full object-contain py-2 sm:py-3"
                />
              )}
            </div>
          </div>

          {/* Mobile Compact 3-Step Flow Indicator */}
          <div className="mt-2 grid grid-cols-3 gap-1.5 lg:hidden">
            {[
              { id: 1, label: '1. حفظ الفاتورة' },
              { id: 2, label: '2. تحديث فوري' },
              { id: 3, label: '3. ظهور بالمتجر' },
            ].map(step => {
              const active = syncStep >= step.id;
              return (
                <div
                  key={step.id}
                  className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold text-center truncate transition-colors duration-200 ${
                    active
                      ? 'bg-[#006D41]/45 border-[#CED46A] text-white'
                      : 'bg-[#081C16]/85 border-[#5FBFA2]/15 text-[#9BB6AC]'
                  }`}
                >
                  {step.label}
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. SLIM, CLEAN TACTILE CONTROL DOCK (Visible Right Under the Side-by-Side 3D Devices!) */}
        <div className="rounded-2xl sm:rounded-3xl bg-[#FCFDFC] border border-[#D4DFDA] p-2.5 sm:p-4 shadow-[0_12px_32px_rgba(0,55,45,0.06)] space-y-2.5 sm:space-y-3">
          <div className="flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-2.5 sm:gap-3">
            {/* 4 Quick Selectable Product Chips (Full Un-truncated Labels on Phones & Desktop) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#004D3F] pl-1">
                <Barcode className="w-4 h-4" strokeWidth={1.75} />
                <span>اختر الصنف:</span>
              </span>
              {items.map(item => {
                const isActive = item.id === selectedItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectSyncItem(item.id)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all duration-200 cursor-pointer flex flex-col items-start sm:flex-row sm:items-center justify-between sm:justify-start gap-1 sm:gap-2 min-w-0 ${
                      isActive
                        ? 'bg-[#004D3F] text-white border-[#004D3F] shadow-sm'
                        : 'bg-[#F4F7F5] text-[#0B1A15] border-[#D4DFDA] hover:border-[#004D3F]/45'
                    }`}
                  >
                    <span className="leading-snug">{item.shortName}</span>
                    <span
                      className={`tabular-nums text-[10px] sm:text-[11px] px-1.5 py-0.5 rounded-md flex-shrink-0 ${
                        isActive
                          ? 'bg-[#CED46A] text-[#04110D]'
                          : 'bg-[#E9F0EC] text-[#006D41]'
                      }`}
                    >
                      {formatSyncEgp(item.pricePiasters)} ج.م
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Action Controls + Direct Store Link */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={sellSyncOne}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 sm:px-4 rounded-xl bg-[#006D41] hover:bg-[#004D3F] text-white text-xs sm:text-sm font-semibold btn-spring cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
                <span>بيع 1 بالباركود</span>
              </button>

              <button
                type="button"
                onClick={bumpSyncPrice}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 sm:px-4 rounded-xl bg-[#E9F0EC] hover:bg-[#DAE5DF] text-[#00372D] border border-[#004D3F]/20 text-xs sm:text-sm font-semibold btn-spring cursor-pointer whitespace-nowrap"
              >
                <TrendingUp className="w-4 h-4 text-[#006D41] flex-shrink-0" strokeWidth={2} />
                <span className="sm:hidden">زوّد +5 ج.م</span>
                <span className="hidden sm:inline">زوّد السعر (+5 ج.م)</span>
              </button>

              <div className="col-span-2 sm:col-span-auto flex items-center gap-1.5 sm:gap-2">
                <a
                  href="/rafiq"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#CED46A] hover:bg-[#DCE17D] text-[#04110D] text-xs sm:text-sm font-semibold btn-spring whitespace-nowrap"
                >
                  <Store className="w-4 h-4" strokeWidth={2} />
                  <span>افتح /rafiq</span>
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
                </a>

                <button
                  type="button"
                  onClick={resetSyncLab}
                  title="رجّع الأرقام من الأول"
                  aria-label="رجّع الأرقام من الأول"
                  className="p-2.5 rounded-xl bg-[#F4F7F5] hover:bg-[#E9F0EC] text-[#475B54] hover:text-[#004D3F] border border-[#D4DFDA] transition-colors cursor-pointer flex-shrink-0"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          {/* Crisp Single-Line Live Feedback Strip */}
          <div
            aria-live="polite"
            className="px-3 sm:px-3.5 py-2 rounded-xl bg-[#E9F0EC] border border-[#D4DFDA] text-[11px] sm:text-xs font-medium text-[#00372D] flex items-center justify-between gap-2 sm:gap-3"
          >
            <span className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-[#006D41] flex-shrink-0" strokeWidth={1.75} />
              <span className="truncate">{lastEventText}</span>
            </span>
            <span className="hidden sm:inline text-[11px] font-semibold text-[#006D41] tabular-nums whitespace-nowrap">
              {selectedItem.shortName} · متوفر {selectedItem.stock} · {formatSyncEgp(selectedItem.pricePiasters)} ج.م
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
