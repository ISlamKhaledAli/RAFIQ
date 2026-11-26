import React from 'react';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock,
  Pill,
  Shirt,
  ShoppingCart,
  UtensilsCrossed,
} from 'lucide-react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AdSector } from '../types';
import { SectorHeroVectors } from './SectorHeroVectors';

interface SectorHookVisualProps {
  sector: AdSector;
  sectorTag: string;
  hookAr: string;
  hookSubAr: string;
  painLabel?: string;
  gainLabel?: string;
  painBullets?: string[];
  accentColor: string;
  isVertical?: boolean;
}

const getSectorIcon = (sector: AdSector, color: string) => {
  const props = { size: 36, color, strokeWidth: 2.3 };
  switch (sector) {
    case 'supermarket':
      return <ShoppingCart {...props} />;
    case 'restaurant':
      return <UtensilsCrossed {...props} />;
    case 'pharmacy':
      return <Pill {...props} />;
    case 'clothing':
      return <Shirt {...props} />;
    case 'management':
      return <BarChart3 {...props} />;
  }
};

export const SectorHookVisual: React.FC<SectorHookVisualProps> = ({
  sector,
  sectorTag,
  hookAr,
  hookSubAr,
  painLabel,
  gainLabel,
  painBullets = [],
  accentColor,
  isVertical = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.75 },
  });

  const headlineSpring = spring({
    frame: frame - 6,
    fps,
    config: { damping: 14, stiffness: 140, mass: 0.7 },
  });

  const contrastSpring = spring({
    frame: frame - 14,
    fps,
    config: { damping: 15, stiffness: 135, mass: 0.75 },
  });

  const shimmerX = interpolate(frame, [10, 55], [-120, 140], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        direction: 'rtl',
        fontFamily: "'Cairo', system-ui, sans-serif",
        padding: isVertical ? '0 38px' : '0 96px',
        width: '100%',
        gap: isVertical ? 26 : 18,
      }}
    >
      {/* Official Rafiq Brand Lockup Hero */}
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: isVertical ? '18px 34px' : '12px 28px',
          borderRadius: 26,
          backgroundColor: 'rgba(0, 34, 27, 0.88)',
          border: `2px solid ${accentColor}66`,
          boxShadow: `0 22px 60px rgba(0,0,0,0.65), 0 0 42px ${accentColor}26`,
          transform: `scale(${logoSpring})`,
          marginBottom: 4,
        }}
      >
        <Img
          src={staticFile('brand/rafiq-logo-full.png')}
          style={{
            height: isVertical ? 96 : 74,
            width: 'auto',
            objectFit: 'contain',
            display: 'block',
          }}
        />
        {/* Light Sweep */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(110deg, transparent 35%, rgba(255,255,255,0.22) 50%, transparent 65%)',
            transform: `translateX(${shimmerX}%)`,
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Animated 2D Flat Vector Sector Hero Illustration */}
      <SectorHeroVectors sector={sector} accentColor={accentColor} size={isVertical ? 260 : 190} />

      {/* Sector Pill */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          backgroundColor: `${accentColor}1a`,
          border: `2px solid ${accentColor}`,
          color: accentColor,
          fontSize: isVertical ? 25 : 22,
          fontWeight: 800,
          padding: '8px 26px',
          borderRadius: 9999,
          transform: `scale(${headlineSpring})`,
        }}
      >
        {getSectorIcon(sector, accentColor)}
        <span>{sectorTag}</span>
      </div>

      {/* Word-by-word RTL Egyptian Hook Headline */}
      <h1
        dir="rtl"
        lang="ar"
        style={{
          fontSize: isVertical ? 64 : 54,
          fontWeight: 900,
          color: '#ffffff',
          lineHeight: 1.24,
          margin: 0,
          maxWidth: isVertical ? 960 : 1180,
          textShadow: '0 8px 32px rgba(0, 0, 0, 0.9)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 16,
          rowGap: 6,
        }}
      >
        {hookAr.split(' ').map((word, wi) => {
          const wSpring = spring({
            frame: frame - 3 - wi * 2,
            fps,
            config: { damping: 16, stiffness: 155, mass: 0.72 },
          });
          const wOpacity = interpolate(frame - 3 - wi * 2, [0, 6], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <span
              key={wi}
              style={{
                display: 'inline-block',
                transform: `translateY(${(1 - wSpring) * 18}px)`,
                opacity: wOpacity,
              }}
            >
              {word}
            </span>
          );
        })}
      </h1>

      <p
        style={{
          fontSize: isVertical ? 32 : 26,
          fontWeight: 700,
          color: '#d1fae5',
          margin: 0,
          lineHeight: 1.42,
          maxWidth: isVertical ? 880 : 1020,
          opacity: interpolate(frame, [10, 18], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        {hookSubAr}
      </p>

      {/* Visual Before -> After Contrast Card */}
      {(painLabel || gainLabel) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            flexWrap: 'wrap',
            marginTop: 8,
            width: isVertical ? 920 : 880,
            opacity: contrastSpring,
            transform: `translateY(${(1 - contrastSpring) * 20}px)`,
          }}
        >
          {painLabel && (
            <div
              style={{
                flex: 1,
                minWidth: 260,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                padding: '16px 20px',
                borderRadius: 18,
                backgroundColor: 'rgba(178, 58, 46, 0.2)',
                border: '1.5px solid rgba(248, 113, 113, 0.55)',
                color: '#fecaca',
                fontSize: 23,
                fontWeight: 800,
              }}
            >
              <Clock size={22} color="#fca5a5" strokeWidth={2.4} />
              <span>{painLabel}</span>
            </div>
          )}

          <ArrowLeft size={26} color={accentColor} strokeWidth={2.8} style={{ flexShrink: 0 }} />

          {gainLabel && (
            <div
              style={{
                flex: 1,
                minWidth: 260,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                padding: '16px 20px',
                borderRadius: 18,
                backgroundColor: `${accentColor}24`,
                border: `2px solid ${accentColor}`,
                color: '#ffffff',
                fontSize: 23,
                fontWeight: 900,
                boxShadow: `0 12px 30px ${accentColor}2a`,
              }}
            >
              <CheckCircle2 size={22} color={accentColor} strokeWidth={2.5} />
              <span>{gainLabel}</span>
            </div>
          )}
        </div>
      )}

      {/* Clean Value Bullets */}
      {painBullets.length > 0 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 12,
            flexWrap: 'wrap',
            opacity: contrastSpring,
          }}
        >
          {painBullets.map((item, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: 'rgba(0, 48, 38, 0.85)',
                border: `1.5px solid ${accentColor}66`,
                color: '#ecfdf5',
                fontSize: 22,
                fontWeight: 800,
                padding: '9px 22px',
                borderRadius: 9999,
              }}
            >
              {item}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
