import React from 'react';
import {
  BarChart3,
  CheckCircle2,
  PackageCheck,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface LaptopMockupProps {
  mode: 'logo' | 'video' | 'dashboard';
  videoSrc?: string;
  secondaryVideoSrc?: string;
  startFromFrame?: number;
  secondaryStartFromFrame?: number;
  switchAtFrame?: number;
  playbackRate?: number;
  width?: number;
  badgeLabel?: string;
  zoomScale?: number;
  focalOrigin?: string;
}

/**
 * Studio-Grade Space-Gray Matte Aluminum Laptop Mockup
 * Grounded high-contrast obsidian bezel frames the Rafiq POS UI seamlessly
 * with trimBefore startFromFrame syncing so viewers always land directly on live workflows.
 */
export const LaptopMockup: React.FC<LaptopMockupProps> = ({
  mode,
  videoSrc,
  secondaryVideoSrc,
  startFromFrame = 0,
  secondaryStartFromFrame = 0,
  switchAtFrame = 155,
  playbackRate = 0.85,
  width = 960,
  badgeLabel,
  zoomScale = 1.0,
  focalOrigin = '50% 50%',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Exact 16:9 inner viewport + bezel allowance
  const screenHeight = Math.round(width * 0.578);
  const ringScale = spring({ frame: frame - 6, fps, config: { damping: 16, stiffness: 135 } });
  const logoSettle = spring({ frame: frame - 10, fps, config: { damping: 18, stiffness: 120 } });

  const showSecondary = Boolean(secondaryVideoSrc && frame >= switchAtFrame);
  const crossfade = secondaryVideoSrc
    ? interpolate(frame, [switchAtFrame - 8, switchAtFrame + 8], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const gentleCameraZoom =
    mode === 'video'
      ? interpolate(frame, [0, 120], [1.0, zoomScale], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        })
      : 1;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
      }}
    >
      {/* Clean Top Status Badge */}
      {badgeLabel && (
        <div
          style={{
            marginBottom: 14,
            backgroundColor: '#02261e',
            color: '#ecfdf5',
            fontSize: 22,
            fontWeight: 900,
            padding: '9px 28px',
            borderRadius: 9999,
            border: '2px solid #34d399',
            fontFamily: "'Cairo', sans-serif",
            whiteSpace: 'nowrap',
            boxShadow: '0 14px 32px rgba(0, 12, 9, 0.52)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            direction: 'rtl',
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: '#34d399',
              boxShadow: '0 0 10px #34d399',
            }}
          />
          <span>{badgeLabel}</span>
        </div>
      )}

      {/* Top Lid / Anodized Space-Gray Chassis */}
      <div
        style={{
          width,
          height: screenHeight,
          background: 'linear-gradient(145deg, #3b4554 0%, #1d2430 48%, #0f141d 100%)',
          borderRadius: '24px 24px 8px 8px',
          padding: 7,
          border: '1.5px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 36px 86px rgba(0, 10, 8, 0.65), 0 0 42px rgba(16, 185, 129, 0.14)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Obsidian Inner Glass Bezel */}
        <div
          style={{
            flex: 1,
            width: '100%',
            backgroundColor: '#070a0f',
            borderRadius: 18,
            padding: '22px 12px 14px',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
          }}
        >
          {/* HD Webcam + Active Emerald LED */}
          <div
            style={{
              position: 'absolute',
              top: 7,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: '#1e293b',
                border: '1px solid #475569',
              }}
            />
            <div
              style={{
                width: 4,
                height: 4,
                borderRadius: '50%',
                backgroundColor: '#10b981',
                boxShadow: '0 0 6px #10b981',
              }}
            />
          </div>

          {/* Inner Screen Viewport */}
          <div
            style={{
              flex: 1,
              width: '100%',
              borderRadius: 10,
              overflow: 'hidden',
              backgroundColor: mode === 'logo' ? '#01241d' : '#f1f5f4',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {mode === 'logo' && (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: 'radial-gradient(circle at 50% 45%, #054436 0%, #011d17 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 26,
                  direction: 'rtl',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    width: 440,
                    height: 440,
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                    filter: 'blur(120px)',
                    opacity: 0.18,
                    pointerEvents: 'none',
                  }}
                />
                <div
                  style={{
                    transform: `scale(${ringScale})`,
                    padding: '28px 54px',
                    borderRadius: 28,
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    boxShadow: '0 22px 54px rgba(0, 0, 0, 0.45)',
                    border: '1.5px solid rgba(52, 211, 153, 0.35)',
                  }}
                >
                  <Img
                    src={staticFile('brand/rafiq-logo-full.png')}
                    style={{ height: 132, width: 'auto', objectFit: 'contain', display: 'block' }}
                  />
                </div>
                <div
                  style={{
                    backgroundColor: '#facc15',
                    color: '#0f172a',
                    fontSize: 27,
                    fontWeight: 900,
                    padding: '10px 36px',
                    borderRadius: 9999,
                    fontFamily: "'Cairo', sans-serif",
                    boxShadow: '0 12px 30px rgba(0, 0, 0, 0.35)',
                    transform: `translateY(${(1 - logoSettle) * 16}px)`,
                    opacity: logoSettle,
                  }}
                >
                  رفيق لإدارة نقاط البيع والمتاجر
                </div>
              </div>
            )}

            {mode === 'video' && videoSrc && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: '#f1f5f4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: secondaryVideoSrc ? 1 - crossfade : 1,
                    transform: `scale(${gentleCameraZoom})`,
                    transformOrigin: focalOrigin,
                  }}
                >
                  <OffthreadVideo
                    src={staticFile(videoSrc)}
                    trimBefore={startFromFrame}
                    playbackRate={playbackRate}
                    muted
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </div>

                {secondaryVideoSrc && showSecondary && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundColor: '#f1f5f4',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: crossfade,
                      transform: `scale(${gentleCameraZoom})`,
                      transformOrigin: focalOrigin,
                    }}
                  >
                    <OffthreadVideo
                      src={staticFile(secondaryVideoSrc)}
                      trimBefore={secondaryStartFromFrame}
                      playbackRate={playbackRate}
                      muted
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </div>
                )}
              </>
            )}

            {mode === 'dashboard' && <RafiqAnalyticsScreen />}

            {/* Subtle Anti-Glare Diagonal Screen Sheen */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(124deg, rgba(255,255,255,0.065) 0%, rgba(255,255,255,0.015) 36%, transparent 37%)',
                pointerEvents: 'none',
                zIndex: 8,
              }}
            />
          </div>
        </div>
      </div>

      {/* Machined Space-Gray Aluminum Base Deck */}
      <div
        style={{
          width: width + 96,
          height: 22,
          background: 'linear-gradient(180deg, #4b5563 0%, #242c38 55%, #10151d 100%)',
          borderTop: '1px solid rgba(255, 255, 255, 0.28)',
          borderRadius: '4px 4px 18px 18px',
          boxShadow: '0 18px 38px rgba(0, 10, 8, 0.55)',
          position: 'relative',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 136,
            height: 7,
            backgroundColor: '#111827',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderTop: 'none',
            borderRadius: '0 0 8px 8px',
          }}
        />
      </div>

      {/* Grounded Ambient Contact Shadow */}
      <div
        style={{
          width: width + 140,
          height: 24,
          marginTop: -6,
          background: 'radial-gradient(ellipse at center, rgba(0, 12, 9, 0.6) 0%, transparent 72%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

/**
 * Animated Rafiq Analytics Dashboard inside Laptop (Scene 7)
 * Precision count-ups ease smoothly and hold >= 0.6s with ZERO overshoot on financial values.
 */
const RafiqAnalyticsScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bars = [48, 72, 61, 88, 76, 95, 84];
  const days = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

  // Financial numbers ease smoothly from 0 to final value over frames 6..38, then hold crisp
  const numEase = interpolate(frame, [6, 38], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const salesVal = Math.round(48750 * numEase).toLocaleString('en-US');
  const profitVal = Math.round(12420 * numEase).toLocaleString('en-US');
  const invVal = Math.round(184 * numEase);
  const onlineVal = Math.round(29 * numEase);

  const kpiCards = [
    { label: 'مبيعات اليوم', value: `${salesVal} ج.م`, color: '#006d41', bg: '#eaf5ee', icon: TrendingUp },
    { label: 'صافي الربح', value: `${profitVal} ج.م`, color: '#004d3f', bg: '#e6f2ed', icon: Wallet },
    { label: 'عدد الفواتير', value: `${invVal} فاتورة`, color: '#0284c7', bg: '#e0f2fe', icon: ShoppingBag },
    { label: 'طلبات الأونلاين', value: `${onlineVal} طلب`, color: '#7c3aed', bg: '#f3e8ff', icon: PackageCheck },
  ];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#eef3f0',
        padding: 22,
        direction: 'rtl',
        fontFamily: "'Cairo', sans-serif",
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#004d3f',
          color: '#ffffff',
          padding: '10px 18px',
          borderRadius: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BarChart3 size={22} color="#34d399" />
          <span style={{ fontSize: 19, fontWeight: 900 }}>لوحة الإحصائيات والأرباح المباشرة</span>
        </div>
        <span
          style={{
            backgroundColor: '#006d41',
            color: '#d1fae5',
            padding: '4px 12px',
            borderRadius: 9999,
            fontSize: 14,
            fontWeight: 800,
          }}
        >
          محدّث لحظياً
        </span>
      </div>

      {/* 4 Colored KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {kpiCards.map((card, i) => {
          const Icon = card.icon;
          const cardPop = spring({
            frame: frame - i * 4,
            fps,
            config: { damping: 18, stiffness: 145 },
          });
          return (
            <div
              key={card.label}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: 14,
                padding: '12px 14px',
                border: '1.5px solid #dce1dc',
                transform: `scale(${0.92 + 0.08 * cardPop})`,
                opacity: cardPop,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#52605d' }}>{card.label}</span>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    backgroundColor: card.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={17} color={card.color} />
                </div>
              </div>
              <span style={{ fontSize: 20, fontWeight: 900, color: card.color }}>{card.value}</span>
            </div>
          );
        })}
      </div>

      {/* Animated Sales Bar Chart */}
      <div
        style={{
          flex: 1,
          backgroundColor: '#ffffff',
          borderRadius: 14,
          border: '1.5px solid #dce1dc',
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>نمو المبيعات الأسبوعي</span>
        <div
          style={{
            flex: 1,
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-around',
            gap: 16,
            paddingTop: 18,
          }}
        >
          {[25, 50, 75].map((lvl) => (
            <div
              key={lvl}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: `${lvl}%`,
                height: 1,
                backgroundColor: '#e2e8f0',
                pointerEvents: 'none',
              }}
            />
          ))}
          {bars.map((pct, i) => {
            const grow = interpolate(frame, [10 + i * 3, 40 + i * 3], [0, pct], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.22, 1, 0.36, 1),
            });
            return (
              <div
                key={days[i]}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  height: '100%',
                  justifyContent: 'flex-end',
                  flex: 1,
                  gap: 6,
                  zIndex: 2,
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 900, color: i === 5 ? '#006d41' : '#52605d' }}>
                  {Math.round(grow)}%
                </span>
                <div
                  style={{
                    width: '72%',
                    height: `${Math.max(4, grow * 0.82)}%`,
                    borderRadius: '8px 8px 0 0',
                    background:
                      i === 5
                        ? 'linear-gradient(180deg, #10b981 0%, #006d41 100%)'
                        : 'linear-gradient(180deg, #006d41 0%, #004d3f 100%)',
                    boxShadow: i === 5 ? '0 8px 20px rgba(16, 185, 129, 0.35)' : 'none',
                  }}
                />
                <span style={{ fontSize: 13, fontWeight: 700, color: '#52605d' }}>{days[i]}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * Tilted Studio Smartphone Mockup (Scene 7)
 * Performs Causal UI Life: clean arrival -> new live online order arrives cleanly mid-scene (no idle wobble).
 */
export const SmartphoneMockup: React.FC<{ tiltDeg?: number }> = ({ tiltDeg = -5 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame: frame - 8, fps, config: { damping: 16, stiffness: 135 } });
  const incomingOrder = spring({ frame: frame - 52, fps, config: { damping: 14, stiffness: 155 } });

  const totalDisplayed = frame >= 52 ? '49,390 ج.م' : '48,750 ج.م';

  const baseOrders = [
    { id: '#1042', customer: 'طلب أونلاين - التوصيل السريع', total: '420 ج.م', status: 'جديد' },
    { id: '#1041', customer: 'طلب أونلاين - استلام من الفرع', total: '890 ج.م', status: 'جاهز' },
    { id: '#1040', customer: 'فاتورة كاشير #1', total: '315 ج.م', status: 'مكتمل' },
  ];

  return (
    <div
      style={{
        width: 344,
        height: 676,
        borderRadius: 46,
        background: 'linear-gradient(145deg, #2d3646 0%, #10151e 50%, #080b10 100%)',
        padding: 13,
        border: '2px solid rgba(255, 255, 255, 0.22)',
        boxShadow: '0 38px 88px rgba(0, 10, 8, 0.65), 0 0 36px rgba(52, 211, 153, 0.14)',
        transform: `rotate(${tiltDeg}deg) translateY(${(1 - enter) * 44}px) scale(${0.9 + 0.1 * enter})`,
        opacity: enter,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      {/* Dynamic Island Pill */}
      <div
        style={{
          position: 'absolute',
          top: 22,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 96,
          height: 22,
          borderRadius: 12,
          backgroundColor: '#070a0f',
          zIndex: 10,
        }}
      />

      {/* Mobile Screen */}
      <div
        style={{
          flex: 1,
          borderRadius: 34,
          backgroundColor: '#eef3f0',
          overflow: 'hidden',
          direction: 'rtl',
          fontFamily: "'Cairo', sans-serif",
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
      >
        {/* Mobile Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #00372d 0%, #006d41 100%)',
            padding: '44px 18px 20px',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  backgroundColor: '#34d399',
                  boxShadow: '0 0 8px #34d399',
                }}
              />
              <span style={{ fontSize: 18, fontWeight: 900 }}>متابعة رفيق موبايل</span>
            </div>
            <Img
              src={staticFile('brand/rafiq-logo-darkbg.png')}
              style={{ width: 32, height: 32, objectFit: 'contain' }}
            />
          </div>
          <div
            style={{
              backgroundColor: 'rgba(255,255,255,0.14)',
              borderRadius: 14,
              padding: '10px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 12, color: '#d1fae5', fontWeight: 700 }}>إجمالي مبيعات اليوم</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#facc15' }}>{totalDisplayed}</div>
            </div>
            <TrendingUp size={26} color="#34d399" />
          </div>
        </div>

        {/* Live Orders List */}
        <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
          <span style={{ fontSize: 15, fontWeight: 900, color: '#0f172a' }}>أحدث الطلبات والفواتير</span>

          {/* Causal Incoming Live Online Order Toast Card (arrives at frame 52) */}
          {frame >= 50 && (
            <div
              style={{
                backgroundColor: '#022c23',
                borderRadius: 14,
                padding: '10px 14px',
                border: '2px solid #34d399',
                boxShadow: '0 10px 24px rgba(0, 109, 65, 0.28)',
                transform: `translateY(${(1 - incomingOrder) * -18}px) scale(${0.92 + 0.08 * incomingOrder})`,
                opacity: incomingOrder,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 14, fontWeight: 900, color: '#34d399' }}>#1043 طلب وارد الآن</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 900,
                    padding: '2px 9px',
                    borderRadius: 9999,
                    backgroundColor: '#facc15',
                    color: '#0f172a',
                  }}
                >
                  أونلاين جديد
                </span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#d1fae5' }}>
                سوبرماركت البركة — التوصيل السريع
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 15, fontWeight: 900, color: '#ffffff' }}>640 ج.م</span>
                <CheckCircle2 size={16} color="#34d399" />
              </div>
            </div>
          )}

          {baseOrders.map((ord, idx) => {
            const slide = spring({
              frame: frame - 16 - idx * 5,
              fps,
              config: { damping: 16, stiffness: 140 },
            });
            return (
              <div
                key={ord.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: 14,
                  padding: '11px 14px',
                  border: '1.5px solid #dce1dc',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
                  transform: `translateY(${(1 - slide) * 18}px)`,
                  opacity: slide,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 5,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 15, fontWeight: 900, color: '#004d3f' }}>{ord.id}</span>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 800,
                      padding: '2px 10px',
                      borderRadius: 9999,
                      backgroundColor: idx === 0 ? '#fef7ec' : '#eaf5ee',
                      color: idx === 0 ? '#b3720e' : '#006d41',
                    }}
                  >
                    {ord.status}
                  </span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#52605d' }}>{ord.customer}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 15, fontWeight: 900, color: '#0f172a' }}>{ord.total}</span>
                  <CheckCircle2 size={16} color="#006d41" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
