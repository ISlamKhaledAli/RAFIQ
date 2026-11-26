import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

interface BrandingOutroProps {
  headlineAr?: string;
  subheadlineAr?: string;
  accentColor?: string;
}

export const BrandingOutro: React.FC<BrandingOutroProps> = ({
  headlineAr = 'خلّي شغلك أسهل وأضمن مع رفيق',
  subheadlineAr = 'شغال بدون نت • تدريب مجاني في محلك • متابعة خطوة بخطوة',
  accentColor = '#00e599',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 125 },
  });

  const buttonSpring = spring({
    frame: frame - 10,
    fps,
    config: { damping: 12, stiffness: 135 },
  });

  const pulse = Math.sin((frame / fps) * 6) * 0.04 + 1;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        direction: 'rtl',
        fontFamily: "'Cairo', system-ui, sans-serif",
        padding: '0 44px',
        zIndex: 100,
        background: 'radial-gradient(circle at 50% 44%, #004235 0%, #001812 100%)',
      }}
    >
      {/* Official Rafiq Brand Full Lockup (Single clean emblem, no duplicate) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: 30,
          padding: '24px 44px',
          borderRadius: 28,
          backgroundColor: 'rgba(0, 32, 24, 0.88)',
          border: `2.5px solid ${accentColor}`,
          boxShadow: `0 25px 65px rgba(0,0,0,0.65), 0 0 48px ${accentColor}38`,
          transform: `scale(${logoSpring})`,
        }}
      >
        <Img
          src={staticFile('brand/rafiq-logo-full.png')}
          style={{
            height: 110,
            width: 'auto',
            objectFit: 'contain',
            display: 'block',
          }}
        />
      </div>

      {/* Natural Closing Headline */}
      <h1
        style={{
          fontSize: 56,
          fontWeight: 900,
          color: '#ffffff',
          margin: 0,
          lineHeight: 1.25,
          maxWidth: 920,
          textShadow: '0 6px 25px rgba(0,0,0,0.85)',
        }}
      >
        {headlineAr}
      </h1>

      {/* Authentic Guarantee Pills */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 12,
          marginTop: 26,
          marginBottom: 24,
          maxWidth: 880,
        }}
      >
        {['بدون اشتراكات شهرية', 'آمن تماماً لو الكهرباء قطعت', 'يشتغل من ويندوز 7 لـ 11'].map(
          (feature, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: `${accentColor}1a`,
                border: `2px solid ${accentColor}88`,
                color: accentColor,
                fontSize: 22,
                fontWeight: 800,
                padding: '9px 22px',
                borderRadius: 9999,
              }}
            >
              {feature}
            </div>
          )
        )}
      </div>

      <p
        style={{
          fontSize: 28,
          fontWeight: 700,
          color: '#d1fae5',
          maxWidth: 820,
          lineHeight: 1.45,
          margin: '0 0 34px 0',
        }}
      >
        {subheadlineAr}
      </p>

      {/* CTA Pill */}
      <div
        style={{
          background: `linear-gradient(90deg, ${accentColor} 0%, #34d399 100%)`,
          color: '#00241c',
          fontSize: 34,
          fontWeight: 900,
          padding: '20px 58px',
          borderRadius: 9999,
          boxShadow: `0 18px 50px ${accentColor}77`,
          transform: `scale(${buttonSpring * pulse})`,
          opacity: interpolate(frame, [8, 16], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        تواصل معانا واطلب تجربتك المجانية
      </div>

      <span
        style={{
          marginTop: 22,
          color: '#a7f3d0',
          fontSize: 22,
          fontWeight: 700,
          opacity: 0.9,
        }}
      >
        تركيب وتدريب سريع على أجهزتك الحالية
      </span>
    </div>
  );
};
