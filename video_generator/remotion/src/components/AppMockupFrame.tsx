import React from 'react';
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

interface AppMockupProps {
  videoSrc: string;
  startFromFrame?: number;
  playbackRate?: number;
  fitMode?: 'contain' | 'cover';
  zoomFrom?: number;
  zoomTo?: number;
  focalX?: number;
  focalY?: number;
  calloutAr?: string;
  calloutSubAr?: string;
  calloutX?: number;
  calloutY?: number;
  accentColor?: string;
  isVertical?: boolean;
}

/**
 * Studio-Grade Space-Gray Obsidian App Window Mockup
 * Inner video viewport maintains true 4:3 aspect ratio (1042x782 vertical / 1013x760 horizontal)
 * so real 1024x768 & 1280x960 POS screen recordings show 100% edge-to-edge without slicing sidebar buttons.
 */
export const AppMockupFrame: React.FC<AppMockupProps> = ({
  videoSrc,
  startFromFrame = 0,
  playbackRate = 0.72,
  fitMode = 'contain',
  zoomFrom = 1.0,
  zoomTo = 1.16,
  focalX = 50,
  focalY = 50,
  calloutAr,
  calloutSubAr,
  accentColor = '#00e599',
  isVertical = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: { damping: 17, stiffness: 135, mass: 0.8 },
  });

  // Intentional camera push-in keeping 100% of POS edges inside viewport with subtle depth
  const zoomStart = 12;
  const zoomEndFrame = Math.max(46, Math.round(durationInFrames * 0.56));
  const clampedZoomTo = isVertical ? Math.min(1.12, zoomTo) : Math.min(1.08, zoomTo);
  const currentScale = interpolate(frame, [zoomStart, zoomEndFrame], [zoomFrom, clampedZoomTo], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const frameWidth = isVertical ? 1042 : 1140;
  // Exact 4:3 video viewport height matching 1024x768 & 1280x960 POS recordings with 0% edge cropping
  const viewportHeight = isVertical ? 782 : 680;

  return (
    <div
      style={{
        position: 'relative',
        width: frameWidth,
        borderRadius: 24,
        overflow: 'hidden',
        border: `2.5px solid ${accentColor}99`,
        boxShadow: `0 38px 100px rgba(0, 0, 0, 0.88), 0 0 54px ${accentColor}2e`,
        backgroundColor: '#0c1412',
        transform: `translateY(${(1 - entrance) * 22}px) scale(${0.96 + 0.04 * entrance})`,
        opacity: interpolate(frame, [0, 7], [0, 1], { extrapolateRight: 'clamp' }),
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Sleek Branded Window Chrome */}
      <div
        style={{
          height: 50,
          flexShrink: 0,
          background: 'linear-gradient(180deg, #12211d 0%, #091411 100%)',
          borderBottom: `1.5px solid ${accentColor}44`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 22px',
          direction: 'rtl',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Img
            src={staticFile('brand/rafiq-logo-darkbg.png')}
            style={{ width: 28, height: 28, objectFit: 'contain' }}
          />
          <span
            style={{
              color: '#ecfdf5',
              fontSize: 18,
              fontWeight: 900,
              fontFamily: "'Cairo', system-ui, sans-serif",
            }}
          >
            نظام رفيق لنقاط البيع
          </span>
        </div>

        <div
          style={{
            padding: '4px 14px',
            borderRadius: 9999,
            backgroundColor: `${accentColor}20`,
            border: `1px solid ${accentColor}66`,
            color: accentColor,
            fontSize: 14,
            fontWeight: 800,
            fontFamily: "'Cairo', system-ui, sans-serif",
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: accentColor,
              boxShadow: `0 0 8px ${accentColor}`,
            }}
          />
          <span>يعمل أوفلاين 100%</span>
        </div>
      </div>

      {/* Exact Aspect-Matched UI Viewport */}
      <div
        style={{
          position: 'relative',
          height: viewportHeight,
          width: '100%',
          overflow: 'hidden',
          backgroundColor: '#f1f5f4',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `scale(${currentScale})`,
            transformOrigin: `${focalX}% ${focalY}%`,
          }}
        >
          <OffthreadVideo
            src={videoSrc}
            trimBefore={startFromFrame}
            playbackRate={playbackRate}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: fitMode === 'cover' && !isVertical ? 'contain' : 'contain',
              objectPosition: `${focalX}% ${focalY}%`,
              backgroundColor: '#f1f5f4',
            }}
          />
        </div>

        {/* Subtle Anti-Glare Diagonal Glass Sheen */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(122deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.01) 34%, transparent 35%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Unobstructed Docked Feature Callout Strip (Never covers real POS buttons/totals!) */}
      {calloutAr && (
        <div
          style={{
            flexShrink: 0,
            background: 'linear-gradient(90deg, #001a14 0%, #022a21 100%)',
            borderTop: `2px solid ${accentColor}88`,
            padding: '13px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            direction: 'rtl',
            fontFamily: "'Cairo', system-ui, sans-serif",
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: '50%',
                backgroundColor: accentColor,
                boxShadow: `0 0 12px ${accentColor}`,
                flexShrink: 0,
              }}
            />
            <span style={{ color: '#ffffff', fontSize: 21, fontWeight: 900 }}>{calloutAr}</span>
          </div>
          {calloutSubAr && (
            <span style={{ color: '#a7f3d0', fontSize: 16, fontWeight: 700 }}>{calloutSubAr}</span>
          )}
        </div>
      )}
    </div>
  );
};
