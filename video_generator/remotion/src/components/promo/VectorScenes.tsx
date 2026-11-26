import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Package,
  Pill,
  ReceiptText,
  ScanBarcode,
  ShieldCheck,
  ShoppingBasket,
  Store,
  Tags,
  Warehouse,
} from 'lucide-react';

interface PosRigProps {
  frame: number;
  fps: number;
  activeCartLine: boolean;
  scannedAmount: number;
  stockCount: number;
  printerRecoilY?: number;
  receiptSlideY?: number;
  showReceipt?: boolean;
  showScannerOnDock?: boolean;
  scannerTiltDeg?: number;
  scannerLiftY?: number;
}

/**
 * Shared 100% Programmatic Studio POS Hardware Rig
 * Sleek Space-Gray Touch Terminal + Embedded Native Rafiq UI + Thermal Printer + Cordless Scanner.
 * Used continuously across Scene 1A and Scene 1B so the camera pushes straight into the terminal
 * with zero bitmap seams or pasted boxes.
 */
const StudioPosHardwareRig: React.FC<PosRigProps> = ({
  frame,
  fps,
  activeCartLine,
  scannedAmount,
  stockCount,
  printerRecoilY = 0,
  receiptSlideY = 0,
  showReceipt = false,
  showScannerOnDock = true,
  scannerTiltDeg = 0,
  scannerLiftY = 0,
}) => {
  const linePop = activeCartLine
    ? spring({ frame: frame - 26, fps, config: { damping: 14, stiffness: 175 } })
    : 0;
  const flashOpacity = activeCartLine
    ? interpolate(frame, [26, 30, 44], [0, 0.45, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;

  return (
    <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id="deskTopGrad1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3832" />
          <stop offset="100%" stopColor="#091a16" />
        </linearGradient>
        <linearGradient id="bezelGrad1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#090f17" />
        </linearGradient>
        <linearGradient id="standMetal1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <radialGradient id="terminalAura1" cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
          <stop offset="70%" stopColor="#004d3f" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#001510" stopOpacity="0" />
        </radialGradient>
        <clipPath id="printerChuteClip1">
          <rect x="1155" y="340" width="136" height="226" />
        </clipPath>
      </defs>

      {/* Studio Desk Plane */}
      <ellipse cx="890" cy="540" rx="580" ry="340" fill="url(#terminalAura1)" />
      <rect x="150" y="726" width="1460" height="44" rx="18" fill="url(#deskTopGrad1)" stroke="#10b981" strokeOpacity="0.32" strokeWidth="2" />
      <rect x="150" y="766" width="1460" height="190" fill="#04120e" />
      <ellipse cx="830" cy="730" rx="340" ry="14" fill="#000000" opacity="0.55" />
      <ellipse cx="1220" cy="730" rx="145" ry="11" fill="#000000" opacity="0.5" />

      {/* SPACE-GRAY POS TOUCH TERMINAL STAND & BEZEL */}
      <g transform="translate(510, 240)">
        {/* Stand Neck & Heavy Base */}
        <path d="M292 384 L368 384 L388 476 L272 476 Z" fill="url(#standMetal1)" />
        <rect x="206" y="468" width="248" height="22" rx="10" fill="#1e293b" stroke="#475569" strokeWidth="2" />

        {/* Outer Chamfered Monitor Frame */}
        <rect x="0" y="0" width="660" height="402" rx="22" fill="url(#bezelGrad1)" stroke="#334155" strokeWidth="3" />
        <rect x="14" y="14" width="632" height="374" rx="14" fill="#f8fafc" />

        {/* Native Live Rafiq POS Header Inside Terminal */}
        <rect x="14" y="14" width="632" height="46" rx="10" fill="#004d3f" />
        <rect x="14" y="48" width="632" height="12" fill="#004d3f" />
        <text x="626" y="44" textAnchor="end" fill="#ffffff" fontSize="19" fontWeight="900" fontFamily="Cairo, sans-serif">
          نظام رفيق POS • الكاشير الفوري
        </text>
        <rect x="28" y="25" width="118" height="24" rx="12" fill="#006d41" stroke="#34d399" strokeWidth="1.5" />
        <text x="87" y="42" textAnchor="middle" fill="#a7f3d0" fontSize="13" fontWeight="800" fontFamily="Cairo, sans-serif">
          أوفلاين 100%
        </text>

        {/* Left Column Inside POS Screen: Product Quick Tiles */}
        <rect x="26" y="72" width="356" height="36" rx="9" fill="#eef2f6" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="366" y="96" textAnchor="end" fill="#64748b" fontSize="14" fontWeight="700" fontFamily="Cairo, sans-serif">
          F2 • امسح الباركود بدون تبديل لغة...
        </text>

        {[
          { x: 26, y: 120, name: 'نسكافيه كلاسيك ١٠٠ جم', price: '145.00 ج.م', active: activeCartLine },
          { x: 208, y: 120, name: 'لبن جهينة ١ لتر', price: '42.00 ج.م', active: false },
          { x: 26, y: 204, name: 'أرز مصري فاخر ١ كجم', price: '35.00 ج.م', active: false },
          { x: 208, y: 204, name: 'جبنة رومي كجم', price: '280.00 ج.م', active: false },
        ].map((tile, idx) => (
          <g key={idx} transform={`translate(${tile.x}, ${tile.y})`}>
            <rect
              width="172"
              height="74"
              rx="10"
              fill={tile.active ? '#eaf5ee' : '#ffffff'}
              stroke={tile.active ? '#006d41' : '#dce1dc'}
              strokeWidth={tile.active ? 2.5 : 1.5}
            />
            <text x="158" y="28" textAnchor="end" fill="#0f172a" fontSize="13" fontWeight="800" fontFamily="Cairo, sans-serif">
              {tile.name}
            </text>
            <rect x="14" y="42" width="84" height="22" rx="6" fill={tile.active ? '#006d41' : '#e6f2ed'} />
            <text
              x="56"
              y="58"
              textAnchor="middle"
              fill={tile.active ? '#ffffff' : '#004d3f'}
              fontSize="12"
              fontWeight="900"
              fontFamily="Cairo, sans-serif"
            >
              {tile.price}
            </text>
          </g>
        ))}

        {/* Stock Deduction Pill */}
        <rect x="26" y="290" width="356" height="84" rx="10" fill="#f1f5f4" stroke="#dce1dc" strokeWidth="1.5" />
        <text x="366" y="320" textAnchor="end" fill="#0f172a" fontSize="15" fontWeight="800" fontFamily="Cairo, sans-serif">
          جرد المخزن التلقائي
        </text>
        <text x="366" y="352" textAnchor="end" fill="#52605d" fontSize="14" fontWeight="700" fontFamily="Cairo, sans-serif">
          الرصيد المتاح: {stockCount} قطعة
        </text>
        <rect x="38" y="308" width="110" height="44" rx="10" fill="#00372d" />
        <text x="93" y="336" textAnchor="middle" fill="#34d399" fontSize="15" fontWeight="900" fontFamily="Cairo, sans-serif">
          محدّث لحظياً
        </text>

        {/* Right Column Inside POS Screen: Active Checkout Cart */}
        <rect x="394" y="72" width="240" height="302" rx="12" fill="#f1f5f4" stroke="#dce1dc" strokeWidth="1.5" />
        <text x="620" y="98" textAnchor="end" fill="#0f172a" fontSize="15" fontWeight="900" fontFamily="Cairo, sans-serif">
          سلة الفاتورة #1044
        </text>

        {activeCartLine ? (
          <g transform={`translate(404, ${112 + (1 - linePop) * 14})`} opacity={linePop}>
            <rect width="220" height="68" rx="10" fill="#ffffff" stroke="#006d41" strokeWidth="2" />
            <text x="208" y="26" textAnchor="end" fill="#0f172a" fontSize="13.5" fontWeight="900" fontFamily="Cairo, sans-serif">
              نسكافيه كلاسيك ١٠٠ جم
            </text>
            <text x="208" y="50" textAnchor="end" fill="#006d41" fontSize="15" fontWeight="900" fontFamily="Cairo, sans-serif">
              1 × 145.00 ج.م
            </text>
          </g>
        ) : (
          <g transform="translate(404, 114)">
            <rect width="220" height="68" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeDasharray="5 4" strokeWidth="1.5" />
            <text x="110" y="40" textAnchor="middle" fill="#64748b" fontSize="13" fontWeight="700" fontFamily="Cairo, sans-serif">
              في انتظار مسح الباركود...
            </text>
          </g>
        )}

        {/* Screen Emerald Flash on Scan */}
        {flashOpacity > 0 && (
          <rect x="394" y="72" width="240" height="302" rx="12" fill="#34d399" opacity={flashOpacity} />
        )}

        {/* POS Terminal Checkout Total & Pay Button */}
        <rect x="404" y="256" width="220" height="58" rx="10" fill="#00372d" />
        <text x="612" y="280" textAnchor="end" fill="#a7f3d0" fontSize="12" fontWeight="700" fontFamily="Cairo, sans-serif">
          المطلوب دفعه
        </text>
        <text x="418" y="302" textAnchor="start" fill="#facc15" fontSize="22" fontWeight="900" fontFamily="Cairo, sans-serif">
          {scannedAmount}.00 ج.م
        </text>
        <rect x="404" y="322" width="220" height="42" rx="10" fill={activeCartLine ? '#006d41' : '#94a3b8'} />
        <text x="514" y="349" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="900" fontFamily="Cairo, sans-serif">
          {activeCartLine ? 'تحصيل وإيصال فوري' : 'جاهز للبيع'}
        </text>
      </g>

      {/* THERMAL 80MM RECEIPT PRINTER + EXTRUDING PAPER STRIP */}
      <g transform={`translate(0, ${printerRecoilY})`}>
        {showReceipt && (
          <g clipPath="url(#printerChuteClip1)">
            <g transform={`translate(1176, ${566 + receiptSlideY})`}>
              <rect x="0" y="0" width="94" height="175" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
              <text x="47" y="24" textAnchor="middle" fill="#004d3f" fontSize="13" fontWeight="900" fontFamily="Cairo, sans-serif">
                رفيق POS
              </text>
              <line x1="12" y1="36" x2="82" y2="36" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 3" />
              <text x="82" y="56" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="800" fontFamily="Cairo, sans-serif">
                نسكافيه ١٠٠جم
              </text>
              <text x="82" y="76" textAnchor="end" fill="#006d41" fontSize="13" fontWeight="900" fontFamily="Cairo, sans-serif">
                145.00 ج.م
              </text>
              <rect x="16" y="92" width="62" height="22" rx="4" fill="#eaf5ee" />
              <text x="47" y="107" textAnchor="middle" fill="#006d41" fontSize="11" fontWeight="900" fontFamily="Cairo, sans-serif">
                تم الدفع
              </text>
              {[0, 6, 11, 18, 25, 31, 37, 44, 50].map((bx, i) => (
                <rect key={i} x={18 + bx} y="124" width={i % 2 === 0 ? 3 : 2} height="22" fill="#0f172a" />
              ))}
            </g>
          </g>
        )}

        {/* Printer Chassis */}
        <g transform="translate(1148, 566)">
          <rect x="0" y="0" width="150" height="160" rx="18" fill="#1e293b" stroke="#475569" strokeWidth="2.5" />
          <rect x="18" y="8" width="114" height="10" rx="5" fill="#020617" />
          <rect x="14" y="42" width="122" height="82" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          <circle cx="116" cy="28" r="5" fill={activeCartLine ? '#34d399' : '#10b981'} />
          <rect x="26" y="25" width="38" height="6" rx="3" fill="#475569" />
        </g>
      </g>

      {/* CORDLESS LASER BARCODE SCANNER */}
      <g
        transform={`translate(${showScannerOnDock ? 404 : 422}, ${490 + scannerLiftY}) rotate(${scannerTiltDeg}, 42, 42)`}
      >
        {/* Dock Base (remains on desk) */}
        <g transform={`translate(-18, ${202 - scannerLiftY}) rotate(${-scannerTiltDeg}, 60, 12)`}>
          <rect x="0" y="0" width="112" height="34" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          <rect x="24" y="-8" width="64" height="10" rx="4" fill="#006d41" />
        </g>
        {/* Ergonomic Scanner Body */}
        <path d="M18 34 L106 18 Q126 16 126 38 L118 68 Q114 78 96 76 L24 68 Z" fill="#0f172a" stroke="#34d399" strokeWidth="2.5" />
        <rect x="108" y="22" width="14" height="42" rx="5" fill="#ef4444" />
        <path d="M36 66 L22 168 Q20 182 36 184 L58 184 Q70 182 70 166 L74 68 Z" fill="#1e293b" stroke="#475569" strokeWidth="2" />
        <rect x="64" y="82" width="10" height="24" rx="4" fill="#facc15" />
      </g>
    </svg>
  );
};

/**
 * Scene 1A (0:00 - 0:02.8): Sleek SaaS Hardware Bento Studio — Zero Humans, Zero Static Bitmaps!
 * Establishes the matte Space-Gray POS Terminal surrounded by staggered retail, pharmacy & apparel SKU modules.
 */
export const StoreReceptionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camZoom = interpolate(frame, [0, 84], [0.97, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const c1 = spring({ frame: frame - 6, fps, config: { damping: 15, stiffness: 150 } });
  const c2 = spring({ frame: frame - 12, fps, config: { damping: 15, stiffness: 150 } });
  const c3 = spring({ frame: frame - 18, fps, config: { damping: 15, stiffness: 150 } });
  const queuePop = spring({ frame: frame - 24, fps, config: { damping: 14, stiffness: 145 } });

  const floatingCards = [
    {
      title: 'سوبرماركت وميزان',
      sub: 'باركود أوتوماتيك بدون تبديل لغة',
      icon: ShoppingBasket,
      color: '#10b981',
      x: 52,
      y: 196,
      anim: c1,
    },
    {
      title: 'صيدليات ومخازن',
      sub: 'تواريخ صلاحية وتعارضات دوائية',
      icon: Pill,
      color: '#38bdf8',
      x: 52,
      y: 358,
      anim: c2,
    },
    {
      title: 'ملابس ومطاعم',
      sub: 'مصفوفة مقاسات وطاولات ودليفري',
      icon: Tags,
      color: '#facc15',
      x: 1385,
      y: 320,
      anim: c3,
    },
  ];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 52% 44%, #063529 0%, #001c16 58%, #00100c 100%)',
      }}
    >
      {/* Calibrated Subtle Architectural Blueprint Grid */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.08 }}>
        {Array.from({ length: 16 }).map((_, i) => (
          <line key={`v-${i}`} x1={i * 128} y1="0" x2={i * 128} y2="1080" stroke="#34d399" strokeWidth="1" />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`h-${i}`} x1="0" y1={i * 128} x2="1920" y2={i * 128} stroke="#34d399" strokeWidth="1" />
        ))}
      </svg>

      {/* Continuous Z-Axis Push Rig Container */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${camZoom})`,
          transformOrigin: '48% 52%',
        }}
      >
        <StudioPosHardwareRig
          frame={frame}
          fps={fps}
          activeCartLine={false}
          scannedAmount={0}
          stockCount={25}
          showScannerOnDock={true}
        />
      </div>

      {/* Staggered Floating Sector Feature Cards Around Terminal */}
      {floatingCards.map(({ title, sub, icon: Icon, color, x, y, anim }) => (
        <div
          key={title}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: 334,
            backgroundColor: 'rgba(0, 29, 23, 0.9)',
            border: `1.5px solid ${color}88`,
            borderRadius: 20,
            padding: '15px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            direction: 'rtl',
            fontFamily: "'Cairo', sans-serif",
            boxShadow: '0 20px 44px rgba(0, 0, 0, 0.45)',
            transform: `translateY(${(1 - anim) * 28}px) scale(${0.92 + 0.08 * anim})`,
            opacity: anim,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: `${color}22`,
              border: `1.5px solid ${color}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon size={24} color={color} strokeWidth={2.2} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ color: '#ffffff', fontSize: 21, fontWeight: 900 }}>{title}</span>
            <span style={{ color: '#cbd5e1', fontSize: 14.5, fontWeight: 700 }}>{sub}</span>
          </div>
        </div>
      ))}

      {/* Store Pressure Pill on Left (Clear of Scanner Dock) */}
      <div
        style={{
          position: 'absolute',
          left: 52,
          top: 528,
          backgroundColor: 'rgba(127, 29, 29, 0.9)',
          border: '1.5px solid #ef4444',
          borderRadius: 9999,
          padding: '11px 22px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          direction: 'rtl',
          fontFamily: "'Cairo', sans-serif",
          transform: `scale(${queuePop})`,
          opacity: queuePop,
        }}
      >
        <Store size={20} color="#facc15" strokeWidth={2.4} />
        <span style={{ color: '#ffffff', fontSize: 18.5, fontWeight: 900 }}>طابور انتظار وجرد يومي شاق؟</span>
      </div>
    </div>
  );
};

/**
 * Scene 1B (0:02.8 - 0:05.8): Causal Scan-to-Receipt Vector Choreography (Z-Axis Continuation)
 * Picks up seamlessly from Scene 1A's 1.07 zoom, slides a packaged barcode item across the counter lane,
 * fires a precision laser beam -> updates native POS terminal cart & stock -> prints animated thermal receipt!
 */
export const CashierActionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Seamless Z-axis continuation from 1.07 -> 1.18 focused squarely on POS + Scanner + Printer
  const camZoom = interpolate(frame, [0, 86], [1.07, 1.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const camY = interpolate(frame, [0, 86], [0, 14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Beat 1 (frames 0..20): Barcode Carton glides onto desk scan pad; cordless scanner lifts & aims
  const cartonX = interpolate(frame, [0, 18], [150, 385], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const scannerLift = interpolate(frame, [2, 18, 52, 68], [0, -28, -28, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const scannerTilt = interpolate(frame, [2, 18, 52, 68], [0, 16, 16, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Beat 2 (frames 16..34): Red-emerald laser beam sweeps cleanly across the carton barcode
  const beamActive = frame >= 16 && frame <= 38;
  const beamSweep = interpolate(frame, [16, 32], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 3 (frame 26+): Same-frame ignition — POS screen updates, counter ticks 0->145, printer recoils & prints!
  const activeCart = frame >= 26;
  const amount = Math.round(
    interpolate(frame, [26, 48], [0, 145], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    })
  );
  const stockCount = frame >= 26 ? 24 : 25;

  const printerRecoilY = interpolate(frame, [36, 40, 48], [0, 6, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const receiptSlideY = interpolate(frame, [38, 72], [0, -148], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const hudPop = spring({ frame: frame - 28, fps, config: { damping: 14, stiffness: 165 } });
  const statPop = spring({ frame: frame - 38, fps, config: { damping: 15, stiffness: 145 } });

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 44%, #063529 0%, #001c16 58%, #00100c 100%)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateY(${camY}px) scale(${camZoom})`,
          transformOrigin: '48% 52%',
        }}
      >
        <StudioPosHardwareRig
          frame={frame}
          fps={fps}
          activeCartLine={activeCart}
          scannedAmount={amount}
          stockCount={stockCount}
          printerRecoilY={printerRecoilY}
          receiptSlideY={receiptSlideY}
          showReceipt={frame >= 36}
          showScannerOnDock={false}
          scannerTiltDeg={scannerTilt}
          scannerLiftY={scannerLift}
        />

        {/* Dynamic Animated Retail Carton + Laser Sweep Overlay */}
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          <defs>
            <linearGradient id="cartonGrad1B" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="laserFan1B" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.14" />
            </linearGradient>
          </defs>

          {/* Sliding Packaged Product Carton */}
          <g transform={`translate(${cartonX}, 602)`}>
            <ellipse cx="64" cy="126" rx="72" ry="9" fill="#000000" opacity="0.45" />
            <rect x="0" y="0" width="128" height="122" rx="14" fill="url(#cartonGrad1B)" stroke="#fde68a" strokeWidth="2.5" />
            <rect x="0" y="0" width="128" height="24" rx="10" fill="#d97706" />
            {/* Crisp White Barcode Sticker */}
            <rect x="18" y="42" width="92" height="54" rx="8" fill="#ffffff" />
            {[0, 7, 13, 21, 29, 36, 44, 52, 58, 66].map((dx, i) => (
              <rect key={i} x={29 + dx} y="50" width={i % 2 === 0 ? 4 : 2.5} height="28" fill="#0f172a" />
            ))}
            <text x="64" y="90" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="800" fontFamily="monospace">
              622300123456
            </text>
          </g>

          {/* Precision Scanner Laser Sweeping Across Carton Barcode Sticker */}
          {beamActive && (
            <g opacity={interpolate(frame, [16, 20, 34, 38], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
              <polygon
                points={`518,496 ${cartonX + 24 + beamSweep * 58},656 ${cartonX + 74 + beamSweep * 40},656`}
                fill="url(#laserFan1B)"
              />
              <line
                x1="518"
                y1="496"
                x2={cartonX + 44 + beamSweep * 48}
                y2="660"
                stroke="#ef4444"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle cx={cartonX + 44 + beamSweep * 48} cy="660" r="8" fill="#ffffff" />
            </g>
          )}
        </svg>
      </div>

      {/* Causal Checkout Live Telemetry Cards (Bottom-Left cleanly away from Printer on Right) */}
      <div
        style={{
          position: 'absolute',
          left: 74,
          bottom: 72,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 14,
          direction: 'rtl',
          fontFamily: "'Cairo', sans-serif",
          zIndex: 12,
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(0, 29, 23, 0.94)',
            border: '2px solid #34d399',
            borderRadius: 22,
            padding: '16px 26px',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            boxShadow: '0 24px 56px rgba(0, 0, 0, 0.55), 0 0 32px rgba(16, 185, 129, 0.24)',
            transform: `translateY(${(1 - hudPop) * 24}px) scale(${0.92 + 0.08 * hudPop})`,
            opacity: hudPop,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 15,
              backgroundColor: '#006d41',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <ScanBarcode size={28} color="#ffffff" strokeWidth={2.3} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ color: '#a7f3d0', fontSize: 17, fontWeight: 700 }}>ضربة باركود فورية بدون تبديل لغة</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: '#ffffff', fontSize: 30, fontWeight: 900 }}>+{amount}.00 ج.م</span>
              <CheckCircle2 size={24} color="#34d399" strokeWidth={2.6} />
            </div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            border: '1.5px solid rgba(250, 204, 21, 0.55)',
            borderRadius: 9999,
            padding: '11px 22px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 16px 36px rgba(0, 0, 0, 0.45)',
            transform: `translateY(${(1 - statPop) * 18}px)`,
            opacity: statPop,
          }}
        >
          <ReceiptText size={20} color="#facc15" strokeWidth={2.4} />
          <span style={{ color: '#fef9c3', fontSize: 20, fontWeight: 800 }}>
            جرد لحظي وإيصال حراري في ثانية واحدة
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 2 Right Half / Integrated Studio Stage (0:05 - 0:10): Pure Vector Financial Chaos Engine
 * Deep emerald-charcoal ambient room (NO static JPEG), dramatic overhead amber spotlight cone,
 * animated falling folders, red ink strike slashing inaccurate ledger, and ERR calculator tape!
 */
export const ChaosPapersScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const deskRise = spring({ frame, fps, config: { damping: 16, stiffness: 135 } });
  const stack1 = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 145 } });
  const stack2 = spring({ frame: frame - 14, fps, config: { damping: 14, stiffness: 145 } });
  const stack3 = spring({ frame: frame - 20, fps, config: { damping: 14, stiffness: 145 } });

  const strikeDraw = interpolate(frame, [26, 48], [240, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const receiptRoll = interpolate(frame, [18, 56], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const alertPop = spring({ frame: frame - 42, fps, config: { damping: 13, stiffness: 165 } });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', backgroundColor: 'transparent' }}>
      <svg viewBox="0 0 960 1080" style={{ width: '100%', height: '100%', display: 'block' }}>
        <defs>
          <radialGradient id="amberSpot2" cx="50%" cy="42%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#b45309" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#05110d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="walnutDesk2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3f2417" />
            <stop offset="100%" stopColor="#1b0e09" />
          </linearGradient>
        </defs>

        <ellipse cx="480" cy="480" rx="460" ry="440" fill="url(#amberSpot2)" />

        {/* Subtle Architectural Ledger Gridlines */}
        <g opacity="0.07" stroke="#34d399" strokeWidth="1.5">
          {[180, 320, 460, 600, 740].map((y) => (
            <line key={y} x1="40" y1={y} x2="920" y2={y} />
          ))}
        </g>

        {/* Discrepancy Floating Slips with Impact Decel (no idle sine bounce) */}
        <g transform={`translate(115, ${185 - (1 - stack1) * 45}) rotate(-16)`} opacity={stack1}>
          <rect x="8" y="10" width="136" height="172" rx="12" fill="#000000" opacity="0.35" />
          <rect width="136" height="172" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.5" />
          <line x1="22" y1="36" x2="112" y2="36" stroke="#ef4444" strokeWidth="7" strokeLinecap="round" />
          <line x1="22" y1="64" x2="98" y2="64" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
          <line x1="22" y1="90" x2="86" y2="90" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
          <path d="M26 132 L108 116" stroke="#ef4444" strokeWidth="4.5" strokeLinecap="round" />
        </g>

        <g transform={`translate(690, ${175 - (1 - stack2) * 45}) rotate(18)`} opacity={stack2}>
          <rect x="8" y="10" width="132" height="164" rx="12" fill="#000000" opacity="0.35" />
          <rect width="132" height="164" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.5" />
          <line x1="20" y1="36" x2="108" y2="36" stroke="#f97316" strokeWidth="7" strokeLinecap="round" />
          <line x1="20" y1="64" x2="96" y2="64" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
          <line x1="20" y1="90" x2="80" y2="90" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* Grounded Walnut Desk */}
        <rect x="44" y="845" width="872" height="44" rx="14" fill="url(#walnutDesk2)" />
        <ellipse cx="480" cy="898" rx="420" ry="20" fill="#000000" opacity="0.48" />

        {/* Desk Clutter Assembly */}
        <g transform={`translate(115, ${375 + (1 - deskRise) * 40})`}>
          {/* 2.5D Corrugated Box */}
          <polygon points="295,255 342,232 342,446 295,470" fill="#9a3412" />
          <rect x="16" y="255" width="280" height="215" rx="10" fill="#c2410c" />
          <rect x="4" y="240" width="304" height="32" rx="7" fill="#ea580c" />
          <rect x="134" y="240" width="48" height="82" fill="#fde68a" opacity="0.86" />
          <rect x="46" y="325" width="98" height="58" rx="6" fill="#f8fafc" />
          {[0, 8, 16, 26, 34, 46, 54].map((dx, i) => (
            <rect key={i} x={58 + dx} y="336" width="4" height="26" fill="#0f172a" />
          ))}

          {/* Stacked Thick Ring Binders */}
          <g transform={`translate(50, ${46 - (1 - stack3) * 32}) rotate(-8)`} opacity={stack3}>
            <rect x="14" y="-8" width="210" height="54" rx="4" fill="#f8fafc" />
            <rect width="236" height="62" rx="10" fill="#dc2626" />
            <rect x="18" y="14" width="84" height="34" rx="6" fill="#ffffff" />
            <circle cx="204" cy="31" r="11" fill="#fca5a5" stroke="#7f1d1d" strokeWidth="2.5" />
          </g>
          <g transform={`translate(82, ${108 - (1 - stack2) * 24}) rotate(4)`} opacity={stack2}>
            <rect x="18" y="-6" width="214" height="54" rx="4" fill="#fef3c7" />
            <rect width="246" height="62" rx="10" fill="#1d4ed8" />
            <rect x="18" y="14" width="84" height="34" rx="6" fill="#ffffff" />
            <circle cx="212" cy="31" r="11" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="2.5" />
          </g>
          <g transform={`translate(66, ${174 - (1 - stack1) * 16}) rotate(-3)`} opacity={stack1}>
            <rect width="256" height="62" rx="10" fill="#4f46e5" />
            <rect x="18" y="14" width="84" height="34" rx="6" fill="#ffffff" />
            <circle cx="222" cy="31" r="11" fill="#c7d2fe" stroke="#312e81" strokeWidth="2.5" />
          </g>

          {/* Open Hardcover Ledger + Animated Crimson Cross-Outs */}
          <g transform="translate(342, 290) rotate(5)">
            <rect x="0" y="0" width="245" height="170" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="2" />
            <rect x="10" y="8" width="108" height="154" rx="4" fill="#f8fafc" />
            <rect x="126" y="8" width="108" height="154" rx="4" fill="#e2e8f0" />
            {[32, 58, 84, 110, 136].map((ly) => (
              <React.Fragment key={ly}>
                <line x1="22" y1={ly} x2="104" y2={ly} stroke="#94a3b8" strokeWidth="4" />
                <line x1="138" y1={ly} x2="220" y2={ly} stroke="#94a3b8" strokeWidth="4" />
              </React.Fragment>
            ))}
            <path
              d="M24 38 L100 100 M100 38 L24 100 M142 54 L216 122 M216 54 L142 122"
              stroke="#dc2626"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="240"
              strokeDashoffset={strikeDraw}
            />
          </g>

          {/* Mechanical Calculator + Uncurling Error Tape */}
          <g transform="translate(565, 315)">
            <path
              d="M55 20 C25 -65, 135 -80, 95 -140 C65 -180, 145 -200, 120 -245"
              stroke="#f8fafc"
              strokeWidth="36"
              fill="none"
              strokeLinecap="round"
              strokeDasharray="420"
              strokeDashoffset={(1 - receiptRoll) * 420}
            />
            <path
              d="M55 20 C25 -65, 135 -80, 95 -140 C65 -180, 145 -200, 120 -245"
              stroke="#94a3b8"
              strokeWidth="4"
              strokeDasharray="8 14"
              fill="none"
              opacity={receiptRoll}
            />
            <rect x="0" y="20" width="136" height="145" rx="16" fill="#0f172a" stroke="#334155" strokeWidth="2.5" />
            <rect x="16" y="34" width="104" height="32" rx="6" fill="#450a0a" />
            <text x="108" y="58" textAnchor="end" fill="#f87171" fontSize="22" fontWeight="900" fontFamily="monospace">
              ERR!
            </text>
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={18 + c * 26}
                  y={78 + r * 22}
                  width="20"
                  height="15"
                  rx="4"
                  fill={c === 3 ? '#f97316' : '#475569'}
                />
              ))
            )}
          </g>
        </g>
      </svg>

      {/* High-Contrast Urgent Shortage Badge Pill */}
      <div
        style={{
          position: 'absolute',
          top: 90,
          left: '50%',
          transform: `translateX(-50%) scale(${alertPop})`,
          backgroundColor: 'rgba(69, 10, 10, 0.94)',
          border: '2.5px solid #ef4444',
          borderRadius: 9999,
          padding: '14px 30px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          direction: 'rtl',
          fontFamily: "'Cairo', sans-serif",
          boxShadow: '0 18px 46px rgba(220, 38, 38, 0.42)',
          whiteSpace: 'nowrap',
        }}
      >
        <AlertTriangle size={28} color="#facc15" strokeWidth={2.5} />
        <span style={{ color: '#ffffff', fontSize: 27, fontWeight: 900 }}>عجز يومي غير مفسّر -340.00 ج.م</span>
      </div>
    </div>
  );
};

/**
 * Scene 8 (1:01 - 1:06): 100% Programmatic Modern SaaS Architectural Expansion Network
 * Replaces static street bitmaps with crisp multi-story emerald architecture, animated fiber sync arcs
 * connecting Single Store -> Flagship Chains -> Central Warehouse, and aerodynamic Rafiq POS fleet arrival!
 */
export const ScalabilityStreetScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const b1 = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 130 } });
  const b2 = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 125 } });
  const b3 = spring({ frame: frame - 32, fps, config: { damping: 16, stiffness: 125 } });

  const arcDraw = interpolate(frame, [24, 72], [860, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const packetT = interpolate(frame, [30, 120], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const fleetX = interpolate(frame, [18, 120], [1980, 1020], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const wheelDeg = interpolate(frame, [18, 120], [0, -760], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const badgePop = spring({ frame: frame - 52, fps, config: { damping: 15, stiffness: 145 } });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#021510' }}>
      <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%', display: 'block' }}>
        <defs>
          <linearGradient id="duskSky8" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#021410" />
            <stop offset="56%" stopColor="#072b23" />
            <stop offset="100%" stopColor="#0a3b30" />
          </linearGradient>
          <linearGradient id="warmBay8" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.62" />
          </linearGradient>
          <linearGradient id="glassTower8" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#123a35" />
            <stop offset="100%" stopColor="#061d19" />
          </linearGradient>
          <linearGradient id="headlight8" x1="1" y1="0.5" x2="0" y2="0.5">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Deep Architectural Night-Emerald Canvas */}
        <rect width="1920" height="820" fill="url(#duskSky8)" />
        <g opacity="0.06" stroke="#34d399" strokeWidth="1.5">
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={`v-${i}`} x1={i * 128} y1="0" x2={i * 128} y2="820" />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`h-${i}`} x1="0" y1={i * 120} x2="1920" y2={i * 120} />
          ))}
        </g>

        {/* Background Skyline Silhouettes */}
        <g fill="#041f19" opacity="0.85">
          <rect x="40" y="470" width="110" height="350" rx="6" />
          <rect x="590" y="435" width="120" height="385" rx="6" />
          <rect x="1370" y="385" width="125" height="435" rx="6" />
        </g>

        {/* Sidewalk + Curbing + Highway Asphalt */}
        <rect y="806" width="1920" height="48" fill="#162925" />
        <rect y="806" width="1920" height="6" fill="#34d399" opacity="0.32" />
        <rect y="854" width="1920" height="226" fill="#050b0e" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={70 + i * 245} y="952" width="135" height="10" rx="5" fill="#d4a843" opacity="0.78" />
        ))}

        {/* Luminous Fiber-Optic Sync Arcs Linking Storefront -> Flagship Chain -> Central Warehouse */}
        <path
          d="M 410 380 Q 670 190 980 310"
          fill="none"
          stroke="#34d399"
          strokeWidth="4"
          strokeDasharray="860"
          strokeDashoffset={arcDraw}
          opacity="0.78"
        />
        <path
          d="M 1180 310 Q 1380 195 1620 380"
          fill="none"
          stroke="#facc15"
          strokeWidth="4"
          strokeDasharray="860"
          strokeDashoffset={arcDraw}
          opacity="0.82"
        />
        {packetT > 0.05 && packetT < 0.98 && (
          <>
            <circle
              cx={(1 - packetT) ** 2 * 410 + 2 * (1 - packetT) * packetT * 670 + packetT ** 2 * 980}
              cy={(1 - packetT) ** 2 * 380 + 2 * (1 - packetT) * packetT * 190 + packetT ** 2 * 310}
              r="8.5"
              fill="#34d399"
            />
            <circle
              cx={(1 - packetT) ** 2 * 1180 + 2 * (1 - packetT) * packetT * 1380 + packetT ** 2 * 1620}
              cy={(1 - packetT) ** 2 * 310 + 2 * (1 - packetT) * packetT * 195 + packetT ** 2 * 380}
              r="8.5"
              fill="#facc15"
            />
          </>
        )}

        {/* NODE 1 (LEFT): Single Boutique Store / Pharmacy */}
        <g transform={`translate(145, ${430 + (1 - b1) * 48})`} opacity={b1}>
          <ellipse cx="200" cy="382" rx="220" ry="12" fill="#000000" opacity="0.45" />
          <polygon points="392,46 430,68 430,378 392,378" fill="#081e19" stroke="#10b981" strokeWidth="2.5" />
          <rect x="0" y="46" width="392" height="332" rx="6" fill="#0f2c25" stroke="#34d399" strokeWidth="3" />
          <rect x="42" y="-38" width="308" height="72" rx="16" fill="#002920" stroke="#34d399" strokeWidth="3" />
          <text x="196" y="8" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="900" fontFamily="Cairo, sans-serif">
            محل أو صيدلية
          </text>
          {[0, 1, 2, 3, 4].map((s) => (
            <path
              key={s}
              d={`M${-6 + s * 80},56 L${74 + s * 80},56 L${74 + s * 80},106 C${74 + s * 80},122 ${-6 + s * 80},122 ${-6 + s * 80},106 Z`}
              fill={s % 2 === 0 ? '#006d41' : '#eab308'}
            />
          ))}
          <rect x="30" y="152" width="194" height="154" rx="12" fill="url(#warmBay8)" stroke="#34d399" strokeWidth="3" />
          <rect x="48" y="198" width="26" height="42" rx="4" fill="#006d41" />
          <rect x="88" y="188" width="30" height="52" rx="4" fill="#ea580c" />
          <rect x="132" y="202" width="26" height="38" rx="4" fill="#0284c7" />
          <rect x="252" y="152" width="110" height="226" rx="10" fill="#041914" stroke="#34d399" strokeWidth="2" />
          <rect x="266" y="232" width="10" height="36" rx="5" fill="#facc15" />
        </g>

        {/* NODE 2 (CENTER-RIGHT): Multi-Story Flagship Supermarket Chain */}
        <g transform={`translate(715, ${255 + (1 - b2) * 58})`} opacity={b2}>
          <ellipse cx="320" cy="560" rx="340" ry="15" fill="#000000" opacity="0.48" />
          <polygon points="620,62 666,86 666,554 620,554" fill="#081e19" stroke="#10b981" strokeWidth="2.5" />
          <rect x="0" y="62" width="620" height="492" rx="8" fill="#0d2922" stroke="#34d399" strokeWidth="3.5" />
          <rect x="0" y="62" width="620" height="68" rx="4" fill="#004d3f" />
          <rect x="0" y="124" width="620" height="6" fill="#d4a843" />
          <rect x="84" y="-36" width="452" height="84" rx="18" fill="#002920" stroke="#facc15" strokeWidth="3.5" />
          <text x="310" y="18" textAnchor="middle" fill="#ffffff" fontSize="32" fontWeight="900" fontFamily="Cairo, sans-serif">
            سوبرماركت وسلاسل فروع
          </text>
          {[0, 1, 2].map((col) => (
            <React.Fragment key={col}>
              <rect
                x={46 + col * 184}
                y="156"
                width="148"
                height="102"
                rx="12"
                fill="url(#warmBay8)"
                stroke="#34d399"
                strokeWidth="3"
              />
              <rect
                x={46 + col * 184}
                y="286"
                width="148"
                height="102"
                rx="12"
                fill="url(#glassTower8)"
                stroke="#34d399"
                strokeWidth="3"
              />
            </React.Fragment>
          ))}
          <rect x="160" y="422" width="300" height="132" rx="10" fill="#021510" stroke="#d4a843" strokeWidth="2.5" />
          <rect x="174" y="434" width="130" height="120" fill="#fef08a" opacity="0.62" />
          <rect x="316" y="434" width="130" height="120" fill="#fef08a" opacity="0.62" />
        </g>

        {/* NODE 3 (FAR RIGHT): Automated Central Warehouse Hub */}
        <g transform={`translate(1455, ${395 + (1 - b3) * 52})`} opacity={b3}>
          <ellipse cx="170" cy="418" rx="185" ry="12" fill="#000000" opacity="0.45" />
          <rect x="0" y="54" width="340" height="360" rx="10" fill="#0e2a23" stroke="#facc15" strokeWidth="3" />
          <rect x="34" y="-34" width="272" height="72" rx="16" fill="#002920" stroke="#facc15" strokeWidth="3" />
          <text x="170" y="12" textAnchor="middle" fill="#fef08a" fontSize="27" fontWeight="900" fontFamily="Cairo, sans-serif">
            المخزن المركزي
          </text>
          {/* Animated Capacity Sync Bars */}
          {[0, 1, 2, 3].map((row) => (
            <g key={row} transform={`translate(34, ${94 + row * 48})`}>
              <rect width="272" height="28" rx="8" fill="#041914" stroke="#10b981" strokeOpacity="0.45" strokeWidth="1.5" />
              <rect
                x="6"
                y="6"
                width={interpolate(frame, [42 + row * 6, 72 + row * 6], [24, 240 - row * 28], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })}
                height="16"
                rx="5"
                fill={row === 0 ? '#facc15' : '#34d399'}
              />
            </g>
          ))}
          <rect x="74" y="294" width="192" height="120" rx="8" fill="#051612" stroke="#475569" strokeWidth="2.5" />
          {[312, 342, 372].map((ly) => (
            <line key={ly} x1="88" y1={ly} x2="252" y2={ly} stroke="#334155" strokeWidth="4" />
          ))}
        </g>

        {/* SLEEK AERODYNAMIC RAFIQ POS FLEET VAN DRIVING LEFT ALONG HIGHWAY */}
        <g transform={`translate(${fleetX}, 712)`}>
          <polygon points="-148,74 10,98 10,140 -148,162" fill="url(#headlight8)" />
          <ellipse cx="188" cy="170" rx="188" ry="18" fill="#000000" opacity="0.52" />
          <path d="M126 36 L48 36 Q20 38 4 92 L4 144 L126 144 Z" fill="#059669" />
          <polygon points="114,48 58,48 30,90 114,90" fill="#e0f2fe" />
          <rect x="2" y="102" width="12" height="22" rx="4" fill="#fde047" />
          <rect x="120" y="8" width="252" height="136" rx="18" fill="#004d3f" stroke="#34d399" strokeWidth="3.5" />
          <rect x="136" y="96" width="220" height="12" rx="6" fill="#34d399" />
          <rect x="136" y="18" width="220" height="68" rx="10" fill="#002b22" />
          <text x="246" y="65" textAnchor="middle" fill="#facc15" fontSize="34" fontWeight="900" fontFamily="Cairo, sans-serif">
            رفيق POS
          </text>
          {[66, 298].map((wx, idx) => (
            <g key={idx} transform={`translate(${wx}, 144) rotate(${wheelDeg})`}>
              <circle cx="0" cy="0" r="32" fill="#0f172a" />
              <circle cx="0" cy="0" r="18" fill="#cbd5e1" />
              <circle cx="0" cy="0" r="6" fill="#334155" />
              <line x1="-14" y1="0" x2="14" y2="0" stroke="#475569" strokeWidth="4" />
              <line x1="0" y1="-14" x2="0" y2="14" stroke="#475569" strokeWidth="4" />
            </g>
          ))}
        </g>
      </svg>

      {/* Bottom Connected Ecosystem Pills */}
      <div
        style={{
          position: 'absolute',
          bottom: 42,
          left: 82,
          display: 'flex',
          gap: 16,
          direction: 'rtl',
          fontFamily: "'Cairo', sans-serif",
          opacity: badgePop,
          transform: `translateY(${(1 - badgePop) * 20}px)`,
        }}
      >
        {[
          { icon: Store, text: 'نقطة بيع مستقلة' },
          { icon: Building2, text: 'مزامنة الفروع والمخازن' },
          { icon: Warehouse, text: 'أداء موحّد أوفلاين وأونلاين' },
        ].map(({ icon: Icon, text }) => (
          <div
            key={text}
            style={{
              backgroundColor: 'rgba(0, 34, 26, 0.92)',
              border: '1.5px solid #34d399',
              borderRadius: 9999,
              padding: '10px 22px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              color: '#ecfdf5',
              fontSize: 20,
              fontWeight: 800,
              boxShadow: '0 14px 32px rgba(0, 0, 0, 0.45)',
            }}
          >
            <Icon size={20} color="#facc15" strokeWidth={2.4} />
            <span>{text}</span>
          </div>
        ))}
      </div>

      {/* Zero-Error Sync Badge Top-Right */}
      <div
        style={{
          position: 'absolute',
          top: 138,
          right: 84,
          backgroundColor: 'rgba(0, 39, 31, 0.92)',
          border: '1.5px solid #34d399',
          borderRadius: 18,
          padding: '10px 20px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          direction: 'rtl',
          fontFamily: "'Cairo', sans-serif",
          opacity: badgePop,
        }}
      >
        <ShieldCheck size={22} color="#34d399" />
        <span style={{ color: '#ffffff', fontSize: 19, fontWeight: 800 }}>12,400+ صنف متزامن لحظياً</span>
        <Package size={18} color="#facc15" />
      </div>
    </div>
  );
};
