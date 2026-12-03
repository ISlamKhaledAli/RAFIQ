import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Monitor, WifiOff, TrendingUp, CheckCircle2 } from 'lucide-react';
import { GUARANTEE_LAYERS } from './landingData';

const LAYER_ICONS = {
  hardware: Monitor,
  offline: WifiOff,
  security: ShieldCheck,
  growth: TrendingUp,
} as const;

export const EngineeringTrustSection: React.FC = () => {
  const [activeLayerId, setActiveLayerId] = useState<string>('offline');
  const activeLayer =
    GUARANTEE_LAYERS.find(l => l.id === activeLayerId) || GUARANTEE_LAYERS[1];

  return (
    <section
      id="why-rafiq"
      aria-label="ضمانات التشغيل والأمان لأصحاب المحلات"
      className="scroll-mt-20 sm:scroll-mt-24 bg-[#E9F0EC] text-[#0B1A15] py-12 sm:py-20 border-b border-[#D4DFDA]"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Right Column: Interactive 4-Pillar Merchant Guarantees (6 cols) */}
          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <div className="space-y-2 mb-4 sm:mb-6">
              <h2 className="text-2xl sm:text-5xl font-semibold text-[#0B1A15] leading-snug sm:leading-[1.35] tracking-tight">
                مصمم على قد شغل محلك ويحمي فلوسك في كل الظروف.
              </h2>
              <p className="text-sm sm:text-lg text-[#475B54] leading-relaxed">
                اضغط على أي ضمان وشوف إزاي رفيق بيوفرلك راحة بال كاملة في المحل وفي الأونلاين.
              </p>
            </div>

            <div className="space-y-2.5 sm:space-y-3">
              {GUARANTEE_LAYERS.map((layer, idx) => {
                const isSelected = layer.id === activeLayerId;
                const Icon = LAYER_ICONS[layer.id as keyof typeof LAYER_ICONS] || ShieldCheck;
                return (
                  <motion.button
                    key={layer.id}
                    type="button"
                    onClick={() => setActiveLayerId(layer.id)}
                    animate={{
                      scale: isSelected ? 1.01 : 1,
                    }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className={`w-full p-3.5 sm:p-4 rounded-2xl border text-right flex items-center justify-between gap-3 sm:gap-4 transition-colors duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#04110D] text-[#EDF4F1] border-[#004D3F] shadow-[0_18px_40px_rgba(4,17,13,0.18)]'
                        : 'bg-[#FCFDFC] text-[#0B1A15] border-[#D4DFDA] hover:border-[#004D3F]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-mono text-sm font-semibold ${
                          isSelected
                            ? 'bg-[#CED46A] text-[#04110D]'
                            : 'bg-[#E9F0EC] text-[#004D3F]'
                        }`}
                      >
                        {layer.step}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-semibold leading-snug">
                          {layer.title}
                        </div>
                        <div
                          className={`text-xs mt-0.5 leading-snug ${
                            isSelected ? 'text-[#9BB6AC]' : 'text-[#475B54]'
                          }`}
                        >
                          {layer.subtitle}
                        </div>
                      </div>
                    </div>

                    <Icon
                      className={`w-5 h-5 flex-shrink-0 ${
                        isSelected ? 'text-[#5FBFA2]' : 'text-[#004D3F]'
                      }`}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span className="sr-only">ضمان {idx + 1}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Left Column: Selected Guarantee Detail Card + Real Business Value Grid (6 cols) */}
          <div className="lg:col-span-6 space-y-5">
            <motion.div
              key={activeLayer.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl bg-[#FCFDFC] border border-[#D4DFDA] p-6 sm:p-8 space-y-5 shadow-[0_14px_40px_rgba(0,55,45,0.06)]"
            >
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#D4DFDA]">
                <div>
                  <span className="text-xs font-semibold text-[#006D41]">
                    ميزة رقم {activeLayer.step}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#0B1A15] mt-1 leading-snug">
                    {activeLayer.title}
                  </h3>
                </div>
              </div>

              <ul className="space-y-3">
                {activeLayer.specs.map(spec => (
                  <li
                    key={spec}
                    className="flex items-start gap-2.5 text-sm sm:text-base text-[#233831]"
                  >
                    <CheckCircle2
                      className="w-5 h-5 text-[#006D41] flex-shrink-0 mt-0.5"
                      strokeWidth={1.75}
                    />
                    <span className="leading-relaxed">{spec}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* 4 Pure Merchant Value Facts (Zero Dev Jargon) */}
            <div className="rounded-3xl bg-[#04110D] text-[#EDF4F1] border border-[#5FBFA2]/20 p-6 grid grid-cols-2 gap-5">
              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-semibold text-[#CED46A] tabular-nums">
                  0% عمولة
                </div>
                <div className="text-xs sm:text-sm text-[#B5CCC4]">
                  كل مبيعات وأرباح متجرك الأونلاين ليك بالكامل
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-semibold text-[#5FBFA2] tabular-nums">
                  100% أوفلاين
                </div>
                <div className="text-xs sm:text-sm text-[#B5CCC4]">
                  بيعك وحسابات محلك شغالة من غير إنترنت
                </div>
              </div>

              <div className="space-y-1 pt-4 border-t border-[#5FBFA2]/15">
                <div className="text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                  11 نشاط جاهز
                </div>
                <div className="text-xs sm:text-sm text-[#B5CCC4]">
                  من السوبرماركت والصيدلية للمطعم والملابس
                </div>
              </div>

              <div className="space-y-1 pt-4 border-t border-[#5FBFA2]/15">
                <div className="text-2xl sm:text-3xl font-semibold text-white">
                  تجهيز فوري
                </div>
                <div className="text-xs sm:text-sm text-[#B5CCC4]">
                  تركيب وتدريب ومتجرك جاهز في نفس اليوم
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
