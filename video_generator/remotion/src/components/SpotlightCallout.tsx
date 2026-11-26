import React from 'react';
import { Sparkles } from 'lucide-react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface SpotlightCalloutProps {
  labelAr: string;
  subAr?: string;
  /** Target point inside the 16:10 viewport (0..100%) */
  focalX: number;
  focalY: number;
  /** Position for the floating glass card inside the viewport (0..100%) */
  calloutX: number;
  calloutY: number;
  accentColor: string;
}

export const SpotlightCallout: React.FC<SpotlightCalloutProps> = ({
  labelAr,
  subAr,
  calloutX,
  calloutY,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({
    frame: frame - 14,
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.65 },
  });

  const opacity = interpolate(frame, [12, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const clampedX = Math.max(20, Math.min(80, calloutX));
  const clampedY = Math.max(14, Math.min(86, calloutY));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      {/* Crisp Glassmorphic RTL Feature Callout Card */}
      <div
        style={{
          position: 'absolute',
          left: `${clampedX}%`,
          top: `${clampedY}%`,
          transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * appear})`,
          opacity,
          direction: 'rtl',
          fontFamily: "'Cairo', system-ui, sans-serif",
          backgroundColor: 'rgba(0, 29, 23, 0.94)',
          border: `2.5px solid ${accentColor}`,
          borderRadius: 18,
          padding: '11px 20px',
          boxShadow: `0 18px 44px rgba(0,0,0,0.72), 0 0 28px ${accentColor}44`,
          maxWidth: 440,
          minWidth: 230,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <Sparkles size={19} color={accentColor} strokeWidth={2.5} style={{ flexShrink: 0 }} />
          <span
            style={{
              color: '#ffffff',
              fontSize: 21,
              fontWeight: 900,
              lineHeight: 1.25,
              whiteSpace: 'nowrap',
            }}
          >
            {labelAr}
          </span>
        </div>
        {subAr && (
          <div
            style={{
              color: '#d1fae5',
              fontSize: 16,
              fontWeight: 700,
              marginTop: 4,
              lineHeight: 1.32,
            }}
          >
            {subAr}
          </div>
        )}
      </div>
    </div>
  );
};
