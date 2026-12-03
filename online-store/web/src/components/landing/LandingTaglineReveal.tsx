import React, { useEffect, useRef, useState } from 'react';

const TAGLINE_LINES = [
  'في محلك، الكاشير شغّال معاك من غير نت وبيحمي كل جنيه في الدرج،',
  'وعلى الموبايل، متجرك الأونلاين شغال لك 24 ساعة بيستقبل طلبات زباينك بنفس أسعارك.',
];

export const LandingTaglineReveal: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const wordsByLine = TAGLINE_LINES.map(line => line.split(/\s+/));
  const totalWords = wordsByLine.reduce((acc, w) => acc + w.length, 0);
  const [revealedCount, setRevealedCount] = useState<number>(() => (reducedMotion ? totalWords : 0));

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setRevealedCount(totalWords);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    let rafId: number | null = null;
    let isVisible = false;

    const update = () => {
      rafId = null;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.92;
      const end = vh * 0.44;
      const progress = Math.max(0, Math.min(1, (start - rect.top) / Math.max(1, start - end)));
      const nextCount = Math.round(progress * totalWords);
      setRevealedCount(prev => Math.max(prev, nextCount));
    };

    const onScroll = () => {
      if (!isVisible || rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      entries => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) update();
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, totalWords]);

  let cursorIndex = 0;

  return (
    <section
      ref={containerRef}
      aria-label="الرسالة الجوهرية لنظام رفيق"
      className="bg-[#04110D] text-[#EDF4F1] py-14 sm:py-28 border-b border-[#5FBFA2]/15"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="max-w-[780px] text-right">
          <h2 className="text-2xl sm:text-5xl font-semibold leading-[1.48] sm:leading-[1.42] tracking-tight">
            {wordsByLine.map((lineWords, lineIdx) => (
              <span key={lineIdx} className="block mb-2">
                {lineWords.map((word, wordIdx) => {
                  const idx = cursorIndex++;
                  const isActive = reducedMotion || idx < revealedCount;
                  return (
                    <span
                      key={`${lineIdx}-${wordIdx}`}
                      className={`inline-block ml-2.5 transition-opacity duration-500 ease-rafiq ${
                        isActive ? 'opacity-100 text-white' : 'opacity-25 text-[#9BB6AC]'
                      }`}
                    >
                      {word}
                    </span>
                  );
                })}
              </span>
            ))}
          </h2>
        </div>
      </div>
    </section>
  );
};
