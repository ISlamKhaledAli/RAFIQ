import React from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  CreditCard,
  Globe,
  Layers,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  WifiOff,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { FontLoader } from '../components/FontLoader';
import {
  CashierActionScene,
  ChaosPapersScene,
  ScalabilityStreetScene,
  StoreReceptionScene,
} from '../components/promo/VectorScenes';
import { LaptopMockup, SmartphoneMockup } from '../components/promo/DeviceMockups';
import {
  AmbientMotionBackdrop,
  CircularFeatureBadge,
  RoundedCalloutBar,
  StackedRectBar,
  WaveBackdrop,
} from '../components/promo/PromoCallouts';
import { PROMO_CONTACT } from '../data/promoConfig';
import promoAudioManifest from '../data/promoAudioManifest.json';

type ManifestEntry = { durationSec: number; frames: number; file: string };
const voMap = promoAudioManifest as Record<string, ManifestEntry>;

const TR = 14; // Transition overlap frames

/** Smooth 2-frame fade-in & 4-frame fade-out audio envelope prevents clip-boundary crackles */
const voEnvelope = (durationInFrames: number) => (f: number) => {
  const fin = interpolate(f, [0, 2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fout = interpolate(f, [Math.max(2, durationInFrames - 4), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return Math.min(fin, fout);
};

export const PROMO_SCENE_FRAMES = {
  s1: voMap.s1_hook?.frames ?? 176,
  s2: voMap.s2_problem?.frames ?? 185,
  s3: voMap.s3_reveal?.frames ?? 223,
  s4: voMap.s4_core?.frames ?? 271,
  s5: voMap.s5_signature?.frames ?? 314,
  s6: voMap.s6_finance?.frames ?? 279,
  s7: voMap.s7_mobile?.frames ?? 220,
  s8: voMap.s8_scale?.frames ?? 216,
  s9: voMap.s9_cta?.frames ?? 201,
};

export const calcPromo72sDuration = (): number => {
  const sum =
    PROMO_SCENE_FRAMES.s1 +
    PROMO_SCENE_FRAMES.s2 +
    PROMO_SCENE_FRAMES.s3 +
    PROMO_SCENE_FRAMES.s4 +
    PROMO_SCENE_FRAMES.s5 +
    PROMO_SCENE_FRAMES.s6 +
    PROMO_SCENE_FRAMES.s7 +
    PROMO_SCENE_FRAMES.s8 +
    PROMO_SCENE_FRAMES.s9;
  return sum - 8 * TR;
};

/** Scene 1: Continuous Camera Hook (Store Overview -> Counter Checkout Focus) */
const Scene1Hook: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const splitAt = Math.round(totalFrames * 0.48);
  const showSecond = frame >= splitAt;
  const badgePop = spring({ frame: frame - 4, fps, config: { damping: 15, stiffness: 145 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#00241c' }}>
      {!showSecond ? (
        <StoreReceptionScene />
      ) : (
        <Sequence from={splitAt} durationInFrames={Math.max(1, totalFrames - splitAt)}>
          <CashierActionScene />
        </Sequence>
      )}

      {/* Top-right floating hook pill with word-level RTL readability */}
      <div
        dir="rtl"
        lang="ar"
        style={{
          position: 'absolute',
          top: 44,
          right: 54,
          fontFamily: "'Cairo', sans-serif",
          backgroundColor: 'rgba(0, 39, 31, 0.94)',
          color: '#ffffff',
          padding: '16px 34px',
          borderRadius: 9999,
          fontSize: 32,
          fontWeight: 900,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          border: '2.5px solid #34d399',
          boxShadow: '0 18px 42px rgba(0, 20, 15, 0.45)',
          transform: `scale(${badgePop})`,
          zIndex: 20,
        }}
      >
        <Sparkles size={28} color="#facc15" />
        <span>
          {!showSecond
            ? 'إدارة متجرك أو صيدليتك بتاخد وقت ومجهود؟'
            : 'زحمة الكاشير وحسابات كل يوم ما بتخلصش؟'}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 2: Seamless Two-Column Motion Graphics Problem Stage (Zero Bitmap, Zero Harsh Split Seam) */
const Scene2Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 140 } });
  const card2 = spring({ frame: frame - 12, fps, config: { damping: 16, stiffness: 140 } });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'row',
        background: 'linear-gradient(155deg, #071511 0%, #0b211b 58%, #05110d 100%)',
      }}
    >
      {/* Left Half: Moody Obsidian-Emerald Warning Column */}
      <div
        style={{
          width: '48%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 72px',
          direction: 'rtl',
          fontFamily: "'Cairo', sans-serif",
          textAlign: 'center',
          gap: 32,
          position: 'relative',
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(220, 38, 38, 0.22)',
            border: '2px solid #ef4444',
            color: '#fecaca',
            padding: '10px 28px',
            borderRadius: 9999,
            fontSize: 25,
            fontWeight: 900,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            boxShadow: '0 12px 28px rgba(0, 0, 0, 0.45)',
            transform: `scale(${enter})`,
          }}
        >
          <AlertCircle size={25} color="#f87171" />
          <span>مشكلة كل محل</span>
        </div>

        <h1
          style={{
            fontSize: 68,
            fontWeight: 900,
            color: '#ffffff',
            margin: 0,
            lineHeight: 1.24,
            textShadow: '0 10px 32px rgba(0, 0, 0, 0.78)',
            transform: `translateY(${(1 - enter) * 24}px)`,
            opacity: enter,
          }}
        >
          كفاية لخبطة
          <br />
          <span style={{ color: '#facc15' }}>ودفاتر ورقية!</span>
        </h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%', maxWidth: 560 }}>
          {[
            { txt: 'أصناف بتتوه وبيان جرد ناقص', anim: enter },
            { txt: 'عجز آخر اليوم مش عارف سببه', anim: card2 },
          ].map(({ txt, anim }) => (
            <div
              key={txt}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1.5px solid rgba(248, 113, 113, 0.44)',
                borderRadius: 20,
                padding: '18px 26px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                fontSize: 28,
                fontWeight: 800,
                color: '#f8fafc',
                boxShadow: '0 14px 32px rgba(0, 0, 0, 0.4)',
                transform: `translateY(${(1 - anim) * 20}px)`,
                opacity: anim,
              }}
            >
              <XCircle size={30} color="#ef4444" style={{ flexShrink: 0 }} />
              <span>{txt}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Half: Animated Vector Paper & Calculator Chaos */}
      <div style={{ width: '52%', height: '100%' }}>
        <ChaosPapersScene />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 3: Solution Reveal — Deep Emerald Studio + Space-Gray Laptop Logo Reveal */
const Scene3Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const laptopEnter = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 125 } });
  const titlePop = spring({ frame: frame - 10, fps, config: { damping: 15, stiffness: 135 } });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #001c16 0%, #00372d 55%, #004d3f 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <AmbientMotionBackdrop orbColor="#34d399" dotColor="rgba(255,255,255,0.07)" />
      <WaveBackdrop variant="bottom" fill="#012019" accentRim="rgba(52, 211, 153, 0.24)" />

      <div
        style={{
          zIndex: 10,
          marginBottom: 24,
          direction: 'rtl',
          fontFamily: "'Cairo', sans-serif",
          textAlign: 'center',
          transform: `translateY(${(1 - titlePop) * -20}px)`,
          opacity: titlePop,
        }}
      >
        <span
          style={{
            display: 'inline-block',
            backgroundColor: '#facc15',
            color: '#0f172a',
            fontSize: 25,
            fontWeight: 900,
            padding: '8px 28px',
            borderRadius: 9999,
            marginBottom: 12,
          }}
        >
          الحل العملي والآمن
        </span>
        <h2 style={{ color: '#ffffff', fontSize: 52, fontWeight: 900, margin: 0 }}>
          نظام رفيق POS لإدارة نشاطك التجاري
        </h2>
      </div>

      <div
        style={{
          zIndex: 10,
          transform: `scale(${0.86 + 0.14 * laptopEnter}) translateY(${(1 - laptopEnter) * 42}px)`,
          opacity: laptopEnter,
        }}
      >
        <LaptopMockup mode="logo" width={880} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: Core Feature 1 — Laptop Glides Right Showing Live Barcode/Scale + Hold Recall */
const Scene4CoreFeature: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const switchAt = Math.round(totalFrames * 0.48);
  const slideRight = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const badgePop = spring({ frame: frame - switchAt, fps, config: { damping: 15, stiffness: 145 } });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #001c16 0%, #003c31 65%, #005240 100%)',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 64px',
        overflow: 'hidden',
      }}
    >
      <AmbientMotionBackdrop orbColor="#34d399" dotColor="rgba(255,255,255,0.07)" />
      <WaveBackdrop variant="bottom" fill="#012019" accentRim="rgba(52, 211, 153, 0.24)" />

      {/* Left Column: Staggered Kinetic Callouts */}
      <div
        style={{
          zIndex: 10,
          width: 730,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 28,
          direction: 'rtl',
          fontFamily: "'Cairo', sans-serif",
        }}
      >
        <RoundedCalloutBar
          text="هيسرّعلك البيع بالباركود والميزان حتى لو الكيبورد عربي"
          bg="#facc15"
          textColor="#0f172a"
          icon={Zap}
          delay={10}
        />

        {frame >= switchAt - 12 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              transform: `scale(${badgePop})`,
            }}
          >
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: '50%',
                backgroundColor: '#02261e',
                border: '4px solid #34d399',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 14px 32px rgba(0,0,0,0.4)',
                flexShrink: 0,
              }}
            >
              <UserCheck size={38} color="#34d399" strokeWidth={2.5} />
            </div>
            <span
              style={{
                backgroundColor: '#02261e',
                border: '2px solid #34d399',
                color: '#ffffff',
                fontSize: 27,
                fontWeight: 900,
                padding: '12px 28px',
                borderRadius: 9999,
                boxShadow: '0 14px 30px rgba(0,0,0,0.35)',
              }}
            >
              العملاء وتعليق الفواتير F6
            </span>
          </div>
        )}

        <RoundedCalloutBar
          text="نظّم حسابات كل عميل وعلّق الفاتورة بضغطة واحدة"
          bg="#006d41"
          textColor="#ffffff"
          icon={CheckCircle2}
          delay={switchAt}
        />
      </div>

      {/* Right Column: Laptop Gliding Right — trimmed past idle start straight into active checkout */}
      <div
        style={{
          zIndex: 10,
          transform: `translateX(${(1 - slideRight) * -220}px)`,
        }}
      >
        <LaptopMockup
          mode="video"
          videoSrc="captures/sm_barcode_scale.mp4"
          startFromFrame={185}
          secondaryVideoSrc="captures/sm_hold_recall.mp4"
          secondaryStartFromFrame={310}
          switchAtFrame={switchAt}
          playbackRate={0.95}
          width={980}
          badgeLabel={frame < switchAt ? 'الباركود والميزان F2' : 'تعليق الفاتورة F6 والعملاء'}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5: Offline Resilience & Verticals — Unified Deep Studio Emerald (ZERO harsh off-white wave!) */
const Scene5Signature: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideLeft = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const switchAt = Math.round(totalFrames * 0.5);

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #001812 0%, #002e25 55%, #004335 100%)',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 64px',
        overflow: 'hidden',
      }}
    >
      <AmbientMotionBackdrop orbColor="#10b981" dotColor="rgba(255,255,255,0.07)" />
      <WaveBackdrop variant="right" fill="#012018" accentRim="rgba(52, 211, 153, 0.25)" />

      {/* Left Column: Laptop Showing Live Multi-Sector Workflows Immediately */}
      <div
        style={{
          zIndex: 10,
          transform: `translateX(${(1 - slideLeft) * 220}px)`,
        }}
      >
        <LaptopMockup
          mode="video"
          videoSrc="captures/ph_alternatives.mp4"
          startFromFrame={120}
          secondaryVideoSrc="captures/cl_size_color_matrix.mp4"
          secondaryStartFromFrame={220}
          switchAtFrame={switchAt}
          playbackRate={0.85}
          width={940}
          badgeLabel={frame < switchAt ? 'أمان أوفلاين + بدائل الصيدلية' : 'مصفوفة الملابس والمطاعم'}
        />
      </div>

      {/* Right Column: Dark-Glass Luminous Medallions */}
      <div
        style={{
          zIndex: 10,
          width: 740,
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
          alignItems: 'flex-start',
        }}
      >
        <CircularFeatureBadge
          text="شغال أوفلاين 100% بدون نت"
          color="#ef4444"
          icon={WifiOff}
          delay={12}
        />
        <CircularFeatureBadge
          text="حماية تامة لو الكهرباء قطعت فجأة"
          color="#10b981"
          icon={ShieldCheck}
          delay={82}
        />
        <CircularFeatureBadge
          text="جاهز للسوبرماركت، الصيدلية، المطعم والملابس"
          color="#38bdf8"
          icon={Layers}
          delay={175}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: Financial & Treasury — Cohesive Deep Emerald + Glass Bars */
const Scene6Finance: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideRight = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #001812 0%, #002e25 55%, #004335 100%)',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 64px',
        overflow: 'hidden',
      }}
    >
      <AmbientMotionBackdrop orbColor="#14b8a6" dotColor="rgba(255,255,255,0.07)" />
      <WaveBackdrop variant="left" fill="#012018" accentRim="rgba(20, 184, 166, 0.25)" />

      {/* Left Column: High-Contrast Dark Glass Feature Bars */}
      <div
        style={{
          zIndex: 10,
          width: 720,
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        <div
          style={{
            direction: 'rtl',
            fontFamily: "'Cairo', sans-serif",
            color: '#facc15',
            fontSize: 40,
            fontWeight: 900,
            marginBottom: 4,
            textShadow: '0 6px 20px rgba(0,0,0,0.45)',
          }}
        >
          تحكم مالي كامل بالمليم
        </div>

        <StackedRectBar
          text="تقفيل الوردية والدرج بالمليم (Z-Report)"
          bg="#ea580c"
          icon={Calculator}
          delay={10}
        />
        <StackedRectBar
          text="مطابقة الكاش والفيزا وإنستاباي والمحافظ"
          bg="#7c3aed"
          icon={CreditCard}
          delay={65}
        />
        <StackedRectBar
          text="صلاحيات الموظفين والمصروفات والربح الصافي"
          bg="#0284c7"
          icon={Users}
          delay={145}
        />
      </div>

      {/* Right Column: Laptop Showing Z-Report Closing Dashboard Immediately */}
      <div
        style={{
          zIndex: 10,
          transform: `translateX(${(1 - slideRight) * -220}px)`,
        }}
      >
        <LaptopMockup
          mode="video"
          videoSrc="captures/mg_zreport_dashboard.mp4"
          startFromFrame={210}
          playbackRate={0.95}
          width={980}
          badgeLabel="تقارير الخزينة والورديات Z-Report"
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7: Multi-Device & Online Store — Cohesive Deep Slate-Emerald Linking Desktop & Mobile */
const Scene7Mobile: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerPop = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 140 } });
  const laptopEnter = spring({ frame: frame - 6, fps, config: { damping: 16, stiffness: 125 } });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #031a21 0%, #062e33 55%, #00372d 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '44px 72px 46px',
        overflow: 'hidden',
      }}
    >
      <AmbientMotionBackdrop orbColor="#34d399" dotColor="rgba(255,255,255,0.08)" />
      <WaveBackdrop variant="bottom" fill="rgba(0, 36, 28, 0.55)" accentRim="rgba(52, 211, 153, 0.24)" />

      {/* Top Headline Pill */}
      <div
        style={{
          zIndex: 10,
          backgroundColor: 'rgba(0, 36, 28, 0.94)',
          border: '2px solid #34d399',
          color: '#ffffff',
          padding: '14px 44px',
          borderRadius: 9999,
          fontSize: 36,
          fontWeight: 900,
          fontFamily: "'Cairo', sans-serif",
          direction: 'rtl',
          boxShadow: '0 18px 42px rgba(0,0,0,0.42)',
          transform: `scale(${headerPop})`,
        }}
      >
        لوحة الإحصائيات ومتجرك الأونلاين على الموبايل
      </div>

      {/* Laptop Left + Smartphone Right Receiving Live Order */}
      <div
        style={{
          zIndex: 10,
          width: '100%',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          gap: 40,
        }}
      >
        <div
          style={{
            transform: `translateX(${(1 - laptopEnter) * -70}px)`,
            opacity: laptopEnter,
          }}
        >
          <LaptopMockup mode="dashboard" width={920} />
        </div>

        <SmartphoneMockup tiltDeg={-5} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: Scalability — Dusk Golden-Hour Commercial Streetscape */
const Scene8Scale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 4, fps, config: { damping: 15, stiffness: 140 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#04191e' }}>
      <ScalabilityStreetScene />

      <div
        style={{
          position: 'absolute',
          top: 44,
          left: '50%',
          transform: `translateX(-50%) scale(${pop})`,
          backgroundColor: 'rgba(0, 39, 31, 0.94)',
          color: '#ffffff',
          padding: '16px 46px',
          borderRadius: 9999,
          fontSize: 38,
          fontWeight: 900,
          fontFamily: "'Cairo', sans-serif",
          direction: 'rtl',
          whiteSpace: 'nowrap',
          border: '2.5px solid #facc15',
          boxShadow: '0 20px 46px rgba(0, 0, 0, 0.45)',
        }}
      >
        يناسب المحل الصغير.. والسلاسل والمخازن الكبيرة
      </div>
    </AbsoluteFill>
  );
};

/** Scene 9: Keynote Dark Emerald Studio CTA Finale */
const Scene9CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoPop = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const textPop = spring({ frame: frame - 8, fps, config: { damping: 15, stiffness: 135 } });
  const cardsPop = spring({ frame: frame - 16, fps, config: { damping: 15, stiffness: 140 } });
  const sheenX = interpolate(frame, [24, 72], [-140, 160], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const contactItems = [
    { icon: Phone, label: PROMO_CONTACT.phoneDisplay, bg: '#006d41', border: '#34d399' },
    { icon: MessageCircle, label: PROMO_CONTACT.whatsappDisplay, bg: '#facc15', text: '#0f172a', border: '#fde047' },
    { icon: Globe, label: PROMO_CONTACT.websiteDisplay, bg: '#022c23', border: '#34d399' },
  ];

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 42%, #054436 0%, #001c16 62%, #00120e 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 90px',
        direction: 'rtl',
        fontFamily: "'Cairo', sans-serif",
        textAlign: 'center',
        overflow: 'hidden',
      }}
    >
      <AmbientMotionBackdrop orbColor="#10b981" dotColor="rgba(255,255,255,0.06)" />

      {/* Concentric Subtle Halo Ring Behind Logo */}
      <div
        style={{
          position: 'absolute',
          width: 720,
          height: 720,
          borderRadius: '50%',
          border: '1.5px solid rgba(52, 211, 153, 0.14)',
          pointerEvents: 'none',
        }}
      />

      {/* Luminous Dark Lockup with Light Sweep */}
      <div
        style={{
          zIndex: 10,
          position: 'relative',
          overflow: 'hidden',
          padding: '28px 54px',
          borderRadius: 32,
          backgroundColor: 'rgba(0, 29, 23, 0.88)',
          border: '2px solid rgba(52, 211, 153, 0.5)',
          boxShadow: '0 28px 70px rgba(0,0,0,0.55), 0 0 54px rgba(16, 185, 129, 0.2)',
          transform: `scale(${logoPop})`,
          marginBottom: 32,
        }}
      >
        <Img
          src={staticFile('brand/rafiq-logo-full.png')}
          style={{ height: 136, width: 'auto', objectFit: 'contain', display: 'block' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(110deg, transparent 36%, rgba(255,255,255,0.18) 50%, transparent 64%)',
            transform: `translateX(${sheenX}%)`,
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Crisp Headline */}
      <h1
        style={{
          zIndex: 10,
          fontSize: 64,
          fontWeight: 900,
          color: '#ffffff',
          margin: '0 0 14px 0',
          lineHeight: 1.25,
          textShadow: '0 8px 30px rgba(0, 0, 0, 0.7)',
          transform: `translateY(${(1 - textPop) * 20}px)`,
          opacity: textPop,
        }}
      >
        {PROMO_CONTACT.ctaHeadlineAr}
      </h1>

      <p
        style={{
          zIndex: 10,
          fontSize: 32,
          fontWeight: 800,
          color: '#a7f3d0',
          margin: '0 0 42px 0',
          opacity: textPop,
        }}
      >
        {PROMO_CONTACT.ctaSubheadlineAr}
      </p>

      {/* CTA Action Pills */}
      <div
        style={{
          zIndex: 10,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 22,
          transform: `scale(${0.92 + 0.08 * cardsPop})`,
          opacity: cardsPop,
        }}
      >
        {contactItems.map((item) => {
          const Icon = item.icon;
          const fg = item.text || '#ffffff';
          return (
            <div
              key={item.label}
              style={{
                backgroundColor: item.bg,
                color: fg,
                padding: '20px 34px',
                borderRadius: 9999,
                border: `2px solid ${item.border}`,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                fontSize: 26,
                fontWeight: 900,
                boxShadow: '0 18px 40px rgba(0, 0, 0, 0.42)',
              }}
            >
              <Icon size={27} color={fg} strokeWidth={2.5} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </div>

      {/* Guarantees Footer */}
      <div
        style={{
          zIndex: 10,
          marginTop: 34,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          fontSize: 24,
          fontWeight: 800,
          opacity: cardsPop,
        }}
      >
        <span
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            color: '#d1fae5',
            padding: '8px 24px',
            borderRadius: 9999,
            border: '1.5px solid rgba(52, 211, 153, 0.45)',
          }}
        >
          بدون اشتراكات شهرية
        </span>
        <span
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            color: '#d1fae5',
            padding: '8px 24px',
            borderRadius: 9999,
            border: '1.5px solid rgba(52, 211, 153, 0.45)',
          }}
        >
          ترخيص مدى الحياة
        </span>
        <span
          style={{
            backgroundColor: 'rgba(250, 204, 21, 0.14)',
            color: '#fde047',
            padding: '8px 24px',
            borderRadius: 9999,
            border: '1.5px solid rgba(250, 204, 21, 0.45)',
            direction: 'ltr',
          }}
        >
          {PROMO_CONTACT.socialHandle}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const RafiqPromo72s: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  const s1 = PROMO_SCENE_FRAMES.s1;
  const s2 = PROMO_SCENE_FRAMES.s2;
  const s3 = PROMO_SCENE_FRAMES.s3;
  const s4 = PROMO_SCENE_FRAMES.s4;
  const s5 = PROMO_SCENE_FRAMES.s5;
  const s6 = PROMO_SCENE_FRAMES.s6;
  const s7 = PROMO_SCENE_FRAMES.s7;
  const s8 = PROMO_SCENE_FRAMES.s8;
  const s9 = PROMO_SCENE_FRAMES.s9;

  const durations = [s1, s2, s3, s4, s5, s6, s7, s8];
  const trStarts: number[] = [];
  let cursor = 0;
  for (const d of durations) {
    cursor += d - TR;
    trStarts.push(Math.max(0, cursor));
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#001711', fontFamily: "'Cairo', sans-serif" }}>
      <FontLoader />

      {/* Warm Calm Background Music Ducked Behind Narration */}
      <Audio src={staticFile('sfx/bg_music_warm.mp3')} volume={0.22} loop />

      {/* Transition Sound Effects */}
      {trStarts.map((startF, i) => (
        <Sequence key={`sfx-${i}`} from={startF} durationInFrames={22}>
          <Audio src={staticFile(i % 2 === 0 ? 'sfx/whoosh.wav' : 'sfx/whip.wav')} volume={0.25} />
        </Sequence>
      ))}

      <TransitionSeries>
        {/* 1. Environment Hook */}
        <TransitionSeries.Sequence durationInFrames={s1}>
          {voMap.s1_hook?.file && (
            <Sequence from={6} durationInFrames={Math.max(1, s1 - 6)}>
              <Audio src={staticFile(voMap.s1_hook.file)} volume={voEnvelope(Math.max(1, s1 - 6))} />
            </Sequence>
          )}
          <Scene1Hook totalFrames={s1} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-left' })}
          timing={linearTiming({ durationInFrames: TR })}
        />

        {/* 2. The Problem */}
        <TransitionSeries.Sequence durationInFrames={s2}>
          {voMap.s2_problem?.file && (
            <Sequence from={6} durationInFrames={Math.max(1, s2 - 6)}>
              <Audio src={staticFile(voMap.s2_problem.file)} volume={voEnvelope(Math.max(1, s2 - 6))} />
            </Sequence>
          )}
          <Scene2Problem />
        </TransitionSeries.Sequence>

        {/* Chapter boundary wipe entering Solution */}
        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-left' })}
          timing={linearTiming({ durationInFrames: TR })}
        />

        {/* 3. Solution Reveal */}
        <TransitionSeries.Sequence durationInFrames={s3}>
          {voMap.s3_reveal?.file && (
            <Sequence from={6} durationInFrames={Math.max(1, s3 - 6)}>
              <Audio src={staticFile(voMap.s3_reveal.file)} volume={voEnvelope(Math.max(1, s3 - 6))} />
            </Sequence>
          )}
          <Scene3Reveal />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-left' })}
          timing={linearTiming({ durationInFrames: TR })}
        />

        {/* 4. Core Feature 1 */}
        <TransitionSeries.Sequence durationInFrames={s4}>
          {voMap.s4_core?.file && (
            <Sequence from={6} durationInFrames={Math.max(1, s4 - 6)}>
              <Audio src={staticFile(voMap.s4_core.file)} volume={voEnvelope(Math.max(1, s4 - 6))} />
            </Sequence>
          )}
          <Scene4CoreFeature totalFrames={s4} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-left' })}
          timing={linearTiming({ durationInFrames: TR })}
        />

        {/* 5. Signature Feature */}
        <TransitionSeries.Sequence durationInFrames={s5}>
          {voMap.s5_signature?.file && (
            <Sequence from={6} durationInFrames={Math.max(1, s5 - 6)}>
              <Audio src={staticFile(voMap.s5_signature.file)} volume={voEnvelope(Math.max(1, s5 - 6))} />
            </Sequence>
          )}
          <Scene5Signature totalFrames={s5} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-left' })}
          timing={linearTiming({ durationInFrames: TR })}
        />

        {/* 6. Financial & Operations */}
        <TransitionSeries.Sequence durationInFrames={s6}>
          {voMap.s6_finance?.file && (
            <Sequence from={6} durationInFrames={Math.max(1, s6 - 6)}>
              <Audio src={staticFile(voMap.s6_finance.file)} volume={voEnvelope(Math.max(1, s6 - 6))} />
            </Sequence>
          )}
          <Scene6Finance />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-left' })}
          timing={linearTiming({ durationInFrames: TR })}
        />

        {/* 7. Multi-Device & Analytics */}
        <TransitionSeries.Sequence durationInFrames={s7}>
          {voMap.s7_mobile?.file && (
            <Sequence from={6} durationInFrames={Math.max(1, s7 - 6)}>
              <Audio src={staticFile(voMap.s7_mobile.file)} volume={voEnvelope(Math.max(1, s7 - 6))} />
            </Sequence>
          )}
          <Scene7Mobile />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-left' })}
          timing={linearTiming({ durationInFrames: TR })}
        />

        {/* 8. Scalability Street */}
        <TransitionSeries.Sequence durationInFrames={s8}>
          {voMap.s8_scale?.file && (
            <Sequence from={6} durationInFrames={Math.max(1, s8 - 6)}>
              <Audio src={staticFile(voMap.s8_scale.file)} volume={voEnvelope(Math.max(1, s8 - 6))} />
            </Sequence>
          )}
          <Scene8Scale />
        </TransitionSeries.Sequence>

        {/* Chapter boundary wipe entering Keynote CTA Finale */}
        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-left' })}
          timing={linearTiming({ durationInFrames: TR })}
        />

        {/* 9. Keynote Dark Emerald CTA End Screen */}
        <TransitionSeries.Sequence durationInFrames={s9}>
          {voMap.s9_cta?.file && (
            <Sequence from={6} durationInFrames={Math.max(1, s9 - 6)}>
              <Audio src={staticFile(voMap.s9_cta.file)} volume={voEnvelope(Math.max(1, s9 - 6))} />
            </Sequence>
          )}
          <Scene9CTA />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Subtle Bottom Progress Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 6,
          backgroundColor: 'rgba(255,255,255,0.1)',
          zIndex: 200,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            backgroundColor: '#34d399',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
