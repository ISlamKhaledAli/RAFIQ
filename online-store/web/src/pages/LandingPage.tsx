import React, { useEffect } from 'react';
import { MotionConfig, motion, useScroll } from 'framer-motion';
import { applyDocumentBranding } from '../utils/documentMeta';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { RafiqScroll3DProvider } from '../components/landing/RafiqScroll3DStage';
import { LandingHeroSection } from '../components/landing/LandingHeroSection';
import { SyncLiveLabSection } from '../components/landing/SyncLiveLabSection';
import { SectorShowcaseSection } from '../components/landing/SectorShowcaseSection';
import { StorefrontThemesShowcase } from '../components/landing/StorefrontThemesShowcase';
import { EngineeringTrustSection } from '../components/landing/EngineeringTrustSection';
import { LandingTaglineReveal } from '../components/landing/LandingTaglineReveal';
import {
  LandingFaqSection,
  LandingFinalCtaAndFooter,
} from '../components/landing/LandingFaqAndFooter';

export interface LandingPageProps {
  onChunkMounted?: () => void;
  onSceneReady?: () => void;
  revealReady?: boolean;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onChunkMounted,
  onSceneReady,
  revealReady = true,
}) => {
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    if (onChunkMounted) {
      onChunkMounted();
    }
  }, [onChunkMounted]);

  useEffect(() => {
    applyDocumentBranding({
      title: 'رفيق | كاشير محلك بدون نت ومتجرك الإلكتروني الأونلاين',
      description:
        'برنامج كاشير سريع يشتغل بدون إنترنت في محلك مع متجر إلكتروني باسمك يستقبل طلبات الزباين بنفس أسعارك بدون عمولات.',
      faviconHref: '/app_icon_512.png',
      appleTouchIconHref: '/app_icon_512.png',
      themeColor: '#04110D',
    });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir="rtl"
        data-landing-root="true"
        className="min-h-screen flex flex-col bg-[#04110D] text-[#EDF4F1] selection:bg-[#CED46A] selection:text-[#04110D]"
      >
        {/* Keyboard Skip to Content Link */}
        <a
          href="#main-landing-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#CED46A] focus:text-[#04110D] focus:text-sm focus:font-semibold"
        >
          تخطي إلى المحتوى
        </a>

        {/* Hairline Scroll Reading Progress Indicator (GPU ScaleX) */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollYProgress }}
          className="fixed top-0 left-0 right-0 h-[2px] bg-[#CED46A] origin-right z-50 pointer-events-none"
        />

        <LandingNavbar />

        <main id="main-landing-content" className="flex-1">
          <RafiqScroll3DProvider onSceneReady={onSceneReady}>
            <LandingHeroSection revealReady={revealReady} />
            <SyncLiveLabSection />
            <SectorShowcaseSection />
          </RafiqScroll3DProvider>
          <StorefrontThemesShowcase />
          <EngineeringTrustSection />
          <LandingTaglineReveal />
          <LandingFaqSection />
          <LandingFinalCtaAndFooter />
        </main>
      </div>
    </MotionConfig>
  );
};

export default LandingPage;
