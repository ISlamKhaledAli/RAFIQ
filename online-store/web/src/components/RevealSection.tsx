import React, { useEffect, useRef, useState } from 'react';

interface Props {
  children: React.ReactNode;
  className?: string;
}

/**
 * Scroll-reveal wrapper powered by IntersectionObserver (once per section).
 * Rises 32px (Spacing-400) and fades 0 -> 1 over 650ms on cubic-bezier(0.22, 1, 0.36, 1).
 * Respects prefers-reduced-motion cleanly.
 */
export const RevealSection: React.FC<Props> = ({ children, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    return typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    if (revealed) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const checkNearViewport = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 350) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (checkNearViewport()) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '120px 0px 300px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed]);

  return (
    <div
      ref={ref}
      className={`${revealed ? 'reveal-visible' : 'reveal-hidden'} ${className}`.trim()}
    >
      {children}
    </div>
  );
};
