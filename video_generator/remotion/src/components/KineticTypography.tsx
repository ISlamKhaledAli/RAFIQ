import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface KineticTextProps {
  text: string;
  subtext?: string;
  badge?: string;
  accentColor?: string;
  size?: 'hero' | 'compact';
  delay?: number;
}

export const KineticTypography: React.FC<KineticTextProps> = ({
  text,
  subtext,
  badge,
  accentColor = '#00e599',
  size = 'compact',
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({
    frame: frame - delay,
    fps,
    config: {
      damping: 14,
      stiffness: 140,
      mass: 0.7,
    },
  });

  const subtextSpring = spring({
    frame: frame - delay - 5,
    fps,
    config: {
      damping: 15,
      stiffness: 120,
      mass: 0.8,
    },
  });

  const opacity = interpolate(frame - delay, [0, 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isHero = size === 'hero';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        direction: 'rtl',
        fontFamily: "'Cairo', system-ui, sans-serif",
        padding: isHero ? '0 48px' : '0 32px',
        zIndex: 50,
        width: '100%',
      }}
    >
      {badge && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            backgroundColor: 'rgba(0, 35, 28, 0.85)',
            border: `2.5px solid ${accentColor}`,
            color: accentColor,
            fontSize: isHero ? 26 : 24,
            fontWeight: 800,
            padding: isHero ? '10px 28px' : '7px 24px',
            borderRadius: 9999,
            marginBottom: isHero ? 28 : 14,
            boxShadow: `0 10px 30px rgba(0, 0, 0, 0.45)`,
            transform: `scale(${titleSpring})`,
            opacity,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: accentColor,
              boxShadow: `0 0 12px ${accentColor}`,
            }}
          />
          <span>{badge}</span>
        </div>
      )}

      <h1
        dir="rtl"
        lang="ar"
        style={{
          fontSize: isHero ? 68 : 49,
          fontWeight: 900,
          color: '#ffffff',
          lineHeight: 1.24,
          margin: 0,
          maxWidth: isHero ? 960 : 980,
          textShadow: '0 6px 28px rgba(0, 0, 0, 0.85)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 14,
          rowGap: 4,
        }}
      >
        {text.split(' ').map((word, wi) => {
          const wSpring = spring({
            frame: frame - delay - wi * 2,
            fps,
            config: { damping: 16, stiffness: 160, mass: 0.7 },
          });
          const wOpacity = interpolate(frame - delay - wi * 2, [0, 6], [0, 1], {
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

      {subtext && (
        <p
          style={{
            fontSize: isHero ? 34 : 27,
            fontWeight: 700,
            color: '#d1fae5',
            margin: isHero ? '22px 0 0 0' : '10px 0 0 0',
            lineHeight: 1.45,
            maxWidth: 920,
            textShadow: '0 3px 14px rgba(0, 0, 0, 0.8)',
            transform: `translateY(${(1 - subtextSpring) * 16}px)`,
            opacity: interpolate(frame - delay - 5, [0, 7], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          {subtext}
        </p>
      )}
    </div>
  );
};
