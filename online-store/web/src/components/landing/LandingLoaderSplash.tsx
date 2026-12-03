import React from 'react';
import { Check, Monitor, Smartphone } from 'lucide-react';

export interface LandingLoaderSplashProps {
  isVisible: boolean;
  isExiting: boolean;
  progress: number;
  stage: 'boot' | 'scene' | 'ready';
}

/**
 * Architectural Pre-Reveal Loader for Rafiq POS Landing Page.
 * Communicates the core POS <-> Online Store connection visually using strictly
 * GPU-composited properties (transform / opacity), obsidian-emerald brand surfaces,
 * zero external spinners, and graceful exit handoff into the 3D Hero.
 */
export const LandingLoaderSplash: React.FC<LandingLoaderSplashProps> = ({
  isVisible,
  isExiting,
  progress,
  stage,
}) => {
  if (!isVisible) return null;

  const clampedProgress = Math.max(8, Math.min(100, Math.round(progress)));
  const isReady = stage === 'ready';

  const statusText = isReady
    ? 'كله جاهز — أهلاً بيك'
    : stage === 'scene'
    ? 'بنربط المحل بالمتجر الحي…'
    : 'بنجهّز لك شاشة الكاشير…';

  return (
    <div
      dir="rtl"
      role="status"
      aria-live="polite"
      aria-label="جاري تجهيز عرض نظام رفيق التفاعلي"
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center px-5 bg-[#04110D] text-[#EDF4F1] select-none overflow-hidden transition-[opacity,transform] duration-[500ms] ease-rafiq ${
        isExiting
          ? 'opacity-0 scale-[1.022] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Ambient Layer 1: Subtle architectural matrix grid matching Landing Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage: 'radial-gradient(rgba(95, 191, 162, 0.55) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      />

      {/* Ambient Layer 2: Calm studio emerald depth wash behind centerpiece */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[480px] h-[480px] rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(0, 109, 65, 0.85) 0%, rgba(4, 17, 13, 0) 68%)',
        }}
      />

      {/* Ambient Layer 3: Architectural viewport corner calibration ticks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-4 sm:inset-8">
        <span className="absolute top-0 right-0 w-5 h-5 border-t border-r border-[#5FBFA2]/30 rounded-tr-lg" />
        <span className="absolute top-0 left-0 w-5 h-5 border-t border-l border-[#5FBFA2]/30 rounded-tl-lg" />
        <span className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-[#5FBFA2]/30 rounded-br-lg" />
        <span className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-[#5FBFA2]/30 rounded-bl-lg" />
      </div>

      {/* Primary Centerpiece Column */}
      <div
        className={`relative z-10 w-full max-w-[320px] flex flex-col items-center text-center transition-transform duration-[500ms] ease-rafiq ${
          isExiting ? '-translate-y-3 scale-[1.035]' : 'translate-y-0 scale-100'
        }`}
      >
        {/* Dual Concentric Orbital Reticles + Obsidian Emblem Pedestal */}
        <div className="relative flex items-center justify-center w-32 h-32">
          <svg
            aria-hidden="true"
            viewBox="0 0 128 128"
            className="rq-loader-orbit-cw absolute inset-0 w-full h-full"
            fill="none"
          >
            <circle
              cx="64"
              cy="64"
              r="58"
              stroke="rgba(95, 191, 162, 0.16)"
              strokeWidth="1"
            />
            <path
              d="M 64 6 A 58 58 0 0 1 118 44"
              stroke="#5FBFA2"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <circle cx="118" cy="44" r="2.2" fill="#5FBFA2" />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 104 104"
            className="rq-loader-orbit-ccw absolute w-[104px] h-[104px]"
            fill="none"
          >
            <circle
              cx="52"
              cy="52"
              r="46"
              stroke="rgba(206, 212, 106, 0.16)"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
            <path
              d="M 16 80 A 46 46 0 0 1 12 36"
              stroke="#CED46A"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          <div className="splash-emblem-enter relative w-20 h-20 rounded-3xl bg-[#071A14] border border-[#5FBFA2]/35 shadow-[0_22px_54px_rgba(0,0,0,0.68)] flex items-center justify-center p-3 overflow-hidden">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.07] to-transparent"
            />
            <img
              src="/logo_white.png"
              alt="شعار رفيق"
              width={52}
              height={52}
              className="w-12 h-12 object-contain relative z-10"
            />
          </div>
        </div>

        {/* Brand Title & Identity Pill */}
        <div className="splash-copy-enter mt-5 space-y-2">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
            نظام رفيق
          </h1>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B261E] border border-[#5FBFA2]/25 text-xs font-medium text-[#A9D5C6]">
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                isReady ? 'bg-[#CED46A]' : 'bg-[#5FBFA2]'
              }`}
            />
            <span>كاشير محلك ومتجرك الأونلاين</span>
          </div>
        </div>

        {/* Visual Micro-Story: Live Signal Flowing Between POS & Online Store */}
        <div className="splash-copy-enter mt-6 w-full max-w-[276px] flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl bg-[#071A14]/90 border border-[#5FBFA2]/20 shadow-[0_12px_30px_rgba(0,0,0,0.35)]">
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="w-7 h-7 rounded-xl bg-[#0B261E] border border-[#5FBFA2]/30 flex items-center justify-center">
              <Monitor className="w-3.5 h-3.5 text-[#5FBFA2]" strokeWidth={1.85} />
            </span>
            <span className="text-[11px] font-semibold text-[#EDF4F1] whitespace-nowrap">
              الكاشير
            </span>
          </div>

          {/* Flowing Pulse Track (Right -> Left in RTL) */}
          <div
            aria-hidden="true"
            className="relative flex-1 h-4 flex items-center overflow-hidden mx-1"
          >
            <div className="w-full h-[1.5px] rounded-full bg-[#12382B]" />
            <div className="rq-loader-signal-runner absolute inset-0 flex items-center justify-start">
              <span
                className={`w-2 h-2 rounded-full ${
                  isReady
                    ? 'bg-[#CED46A] shadow-[0_0_8px_rgba(206,212,106,0.9)]'
                    : 'bg-[#5FBFA2] shadow-[0_0_8px_rgba(95,191,162,0.85)]'
                }`}
              />
            </div>
            <div className="rq-loader-signal-runner rq-loader-signal-runner-delay absolute inset-0 flex items-center justify-start">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isReady ? 'bg-[#5FBFA2]' : 'bg-[#CED46A]'
                }`}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="text-[11px] font-semibold text-[#EDF4F1] whitespace-nowrap">
              المتجر
            </span>
            <span
              className={`w-7 h-7 rounded-xl border flex items-center justify-center transition-colors duration-300 ${
                isReady
                  ? 'bg-[#123326] border-[#CED46A]/65'
                  : 'bg-[#0B261E] border-[#CED46A]/35'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-[#CED46A]" strokeWidth={1.85} />
            </span>
          </div>
        </div>

        {/* Status Copy + Precision Tabular Percentage + GPU ScaleX Rail */}
        <div className="splash-rail-enter mt-5 w-full max-w-[276px]">
          <div className="flex items-center justify-between gap-2 text-xs mb-2">
            <span
              className={`inline-flex items-center gap-1.5 font-medium transition-colors duration-300 ${
                isReady ? 'text-[#CED46A]' : 'text-[#9BB6AC]'
              }`}
            >
              {isReady && <Check className="w-3.5 h-3.5 text-[#CED46A]" strokeWidth={2.4} />}
              <span>{statusText}</span>
            </span>
            <span className="tabular-nums font-semibold text-[#CED46A]">
              {clampedProgress}%
            </span>
          </div>

          <div
            aria-hidden="true"
            className="relative w-full h-1.5 rounded-full bg-[#0A221B] border border-[#5FBFA2]/15 overflow-hidden"
          >
            <div
              className="absolute inset-0 rounded-full origin-right transition-transform duration-150 ease-out"
              style={{
                transform: `scaleX(${clampedProgress / 100})`,
                backgroundColor: isReady ? '#CED46A' : '#5FBFA2',
              }}
            />
            {!isReady && (
              <div className="splash-rail-shimmer absolute inset-y-0 w-1/2 rounded-full bg-gradient-to-l from-transparent via-white/30 to-transparent" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
