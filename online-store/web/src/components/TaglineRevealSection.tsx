import React, { useEffect, useRef, useState } from 'react';

interface Props {
  storeName: string;
}

/**
 * Mandatory B11 Tagline Reveal Section:
 * Minimum two lines, max-width 680px, words activate individually in reading order
 * from muted opacity (~0.25) to full text color as the section scrolls into view.
 * Uses IntersectionObserver + requestAnimationFrame throttle; honors prefers-reduced-motion.
 */
export const TaglineRevealSection: React.FC<Props> = ({ storeName }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [revealedCount, setRevealedCount] = useState<number>(() => (reducedMotion ? 999 : 0));

  const lines = [
    `في ${storeName}، أسعار المحل الرسمية تصلك لباب بيتك`,
    'بلا عمولات إضافية، وبمخزون محدّث لحظة بلحظة.',
  ];
  const allWords = lines.map(line => line.split(/\s+/));
  const totalWords = allWords.reduce((sum, words) => sum + words.length, 0);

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

    const updateProgress = () => {
      rafId = null;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Progress from 0 when element enters bottom 85% of viewport to 1 at 35% from top
      const start = vh * 0.88;
      const end = vh * 0.35;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const clamped = Math.max(0, Math.min(1, raw));
      const count = Math.round(clamped * totalWords);
      setRevealedCount(prev => Math.max(prev, count));
    };

    const onScroll = () => {
      if (!isVisible || rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    const observer = new IntersectionObserver(
      entries => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) {
          updateProgress();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    updateProgress();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, totalWords]);

  let runningIndex = 0;

  return (
    <section
      ref={containerRef}
      aria-label="وعد الجودة والأسعار"
      className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 my-8 sm:my-12"
    >
      <div className="bg-store-card rounded-3xl border border-store-line p-6 sm:p-12 text-right">
        <div className="max-w-[680px] space-y-2">
          <h2 className="text-2xl sm:text-4xl font-semibold leading-snug tracking-tight">
            {allWords.map((lineWords, lineIdx) => (
              <span key={lineIdx} className="block">
                {lineWords.map((word, wordIdx) => {
                  const currentIdx = runningIndex++;
                  const isActive = reducedMotion || currentIdx < revealedCount;
                  return (
                    <span
                      key={`${lineIdx}-${wordIdx}`}
                      className={`inline-block ml-2 transition-opacity duration-500 ease-rafiq ${
                        isActive ? 'opacity-100 text-store-text' : 'opacity-25 text-store-text'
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
