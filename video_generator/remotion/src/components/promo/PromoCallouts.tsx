import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Architectural Studio Ambient Depth Texture (subtle grid + soft studio spotlight vignette, zero idle wobble)
 */
export const AmbientMotionBackdrop: React.FC<{
  orbColor?: string;
  dotColor?: string;
}> = ({ orbColor = '#10b981', dotColor = 'rgba(255,255,255,0.07)' }) => {
  const frame = useCurrentFrame();
  const sheenDrift = interpolate(frame, [0, 300], [0, 24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${dotColor} 1.8px, transparent 1.8px)`,
          backgroundSize: '42px 42px',
          opacity: 0.52,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: -140 + sheenDrift,
          right: -110 + sheenDrift,
          width: 520,
          height: 520,
          borderRadius: '50%',
          backgroundColor: orbColor,
          filter: 'blur(150px)',
          opacity: 0.2,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -150 - sheenDrift,
          left: -110 - sheenDrift,
          width: 540,
          height: 540,
          borderRadius: '50%',
          backgroundColor: orbColor,
          filter: 'blur(160px)',
          opacity: 0.16,
        }}
      />
    </div>
  );
};

/**
 * Deep Studio Architectural Wave Layer (always dark-harmonized, zero stark white eye-fatigue blocks)
 */
export const WaveBackdrop: React.FC<{
  variant: 'bottom' | 'right' | 'left';
  fill?: string;
  accentRim?: string;
}> = ({ variant, fill = '#01241c', accentRim = 'rgba(52, 211, 153, 0.22)' }) => {
  const frame = useCurrentFrame();
  const settle = interpolate(frame, [0, 40], [28, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  if (variant === 'bottom') {
    return (
      <svg
        viewBox="0 0 1920 380"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: 320,
          pointerEvents: 'none',
        }}
        preserveAspectRatio="none"
      >
        <path
          d={`M0,${126 + settle} C480,${14 - settle} 1120,${236 + settle} 1920,${78 - settle} L1920,380 L0,380 Z`}
          fill={accentRim}
        />
        <path
          d={`M0,${148 + settle} C480,${34 - settle} 1120,${254 + settle} 1920,${98 - settle} L1920,380 L0,380 Z`}
          fill={fill}
        />
      </svg>
    );
  }

  if (variant === 'right') {
    return (
      <svg
        viewBox="0 0 1920 1080"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
        preserveAspectRatio="none"
      >
        <path
          d={`M${1025 + settle},0 C${905 - settle},320 ${1105 + settle},720 ${965 - settle},1080 L1920,1080 L1920,0 Z`}
          fill={accentRim}
        />
        <path
          d={`M${1050 + settle},0 C${930 - settle},320 ${1130 + settle},720 ${990 - settle},1080 L1920,1080 L1920,0 Z`}
          fill={fill}
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 1920 1080"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
      preserveAspectRatio="none"
    >
      <path
        d={`M0,0 L${895 - settle},0 C${1005 - settle},340 ${825 + settle},740 ${935 - settle},1080 L0,1080 Z`}
        fill={accentRim}
      />
      <path
        d={`M0,0 L${870 - settle},0 C${980 - settle},340 ${800 + settle},740 ${910 - settle},1080 L0,1080 Z`}
        fill={fill}
      />
    </svg>
  );
};

/**
 * Crisp Kinetic Callout Pill Bar (Scene 4)
 */
export const RoundedCalloutBar: React.FC<{
  text: string;
  bg: string;
  textColor?: string;
  icon?: LucideIcon;
  delay?: number;
}> = ({ text, bg, textColor = '#0f172a', icon: Icon, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - delay,
    fps,
    config: { damping: 16, stiffness: 145 },
  });

  const opacity = interpolate(frame - delay, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 16,
        backgroundColor: bg,
        color: textColor,
        padding: '20px 34px',
        borderRadius: 9999,
        fontSize: 29,
        fontWeight: 900,
        fontFamily: "'Cairo', sans-serif",
        direction: 'rtl',
        border: '1.5px solid rgba(255,255,255,0.2)',
        boxShadow: '0 20px 44px rgba(0, 0, 0, 0.35)',
        transform: `translateX(${(1 - enter) * -48}px) scale(${0.94 + 0.06 * enter})`,
        opacity,
        maxWidth: 720,
        lineHeight: 1.35,
      }}
    >
      {Icon && <Icon size={30} color={textColor} strokeWidth={2.5} style={{ flexShrink: 0 }} />}
      <span>{text}</span>
    </div>
  );
};

/**
 * Dark-Studio Glassmorphic Feature Medallion Badge (Scene 5)
 * High contrast dark emerald surface + luminous semantic rim eliminates harsh white-on-white glare.
 */
export const CircularFeatureBadge: React.FC<{
  text: string;
  color: string;
  icon: LucideIcon;
  delay?: number;
}> = ({ text, color, icon: Icon, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: frame - delay,
    fps,
    config: { damping: 15, stiffness: 150 },
  });

  const opacity = interpolate(frame - delay, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        direction: 'rtl',
        transform: `translateX(${(1 - pop) * 44}px) scale(${0.92 + 0.08 * pop})`,
        opacity,
      }}
    >
      {/* Luminous Icon Medallion */}
      <div
        style={{
          width: 100,
          height: 100,
          borderRadius: '50%',
          backgroundColor: '#02261e',
          border: `4px solid ${color}`,
          boxShadow: `0 14px 38px rgba(0,0,0,0.45), 0 0 28px ${color}44`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={44} color={color} strokeWidth={2.4} />
      </div>

      {/* High-Contrast Dark Glass Feature Card */}
      <div
        style={{
          backgroundColor: 'rgba(1, 32, 25, 0.92)',
          border: `2px solid ${color}88`,
          borderRadius: 22,
          padding: '18px 28px',
          boxShadow: '0 18px 40px rgba(0, 0, 0, 0.4)',
          maxWidth: 550,
        }}
      >
        <span
          style={{
            color: '#f8fafc',
            fontSize: 29,
            fontWeight: 900,
            fontFamily: "'Cairo', sans-serif",
            lineHeight: 1.35,
            display: 'block',
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

/**
 * Architectural Glass Feature Bar with Accent Icon Box (Scene 6)
 */
export const StackedRectBar: React.FC<{
  text: string;
  bg: string;
  icon: LucideIcon;
  delay?: number;
}> = ({ text, bg, icon: Icon, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slide = spring({
    frame: frame - delay,
    fps,
    config: { damping: 16, stiffness: 145 },
  });

  const opacity = interpolate(frame - delay, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        backgroundColor: 'rgba(2, 34, 27, 0.94)',
        color: '#ffffff',
        padding: '22px 28px',
        borderRadius: 20,
        fontSize: 28,
        fontWeight: 900,
        fontFamily: "'Cairo', sans-serif",
        direction: 'rtl',
        border: `2px solid ${bg}aa`,
        boxShadow: `0 18px 42px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255,255,255,0.12)`,
        transform: `translateX(${(1 - slide) * -52}px)`,
        opacity,
        width: '100%',
        maxWidth: 680,
      }}
    >
      <div
        style={{
          width: 54,
          height: 54,
          borderRadius: 14,
          backgroundColor: bg,
          boxShadow: `0 8px 20px ${bg}55`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={28} color="#ffffff" strokeWidth={2.5} />
      </div>
      <span style={{ lineHeight: 1.3 }}>{text}</span>
    </div>
  );
};
