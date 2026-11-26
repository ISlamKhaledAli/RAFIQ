import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AdSector } from '../types';

/**
 * Custom Causal Animated Vector Hero Scenes for ALL 10 Sector Commercials.
 * Every motion performs a causal micro-story (no idle sine wobble):
 * - supermarket: barcode beam sweeps -> instant verified badge snap & cart glide
 * - restaurant: serving cloche lifts -> steaming plate reveal & kitchen ticket rises
 * - pharmacy: clinical shield locks -> diagnostic beam scans pill capsule -> safe check
 * - clothing: rack shirt settles -> size/color matrix swatches ripple -> price tag stamps
 * - management: profit bars race up in sequence -> audit vault badge locks cleanly
 */
export const SectorHeroVectors: React.FC<{
  sector: AdSector;
  accentColor: string;
  size?: number;
}> = ({ sector, accentColor, size = 240 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 150, mass: 0.78 } });
  const stageEnter = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 135 } });
  const actionBeat = interpolate(frame, [14, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const confirmPop = spring({ frame: frame - 36, fps, config: { damping: 13, stiffness: 165 } });

  // Specific causal movements
  const laserY = interpolate(frame, [12, 34], [52, 86], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const laserActive = frame >= 12 && frame <= 38 ? 0.95 : 0;
  const clocheLift = interpolate(frame, [16, 40], [0, -16], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const ticketRise = interpolate(frame, [24, 46], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        width: size,
        height: Math.round(size * 0.68),
        transform: `scale(${0.88 + 0.12 * pop})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg viewBox="0 0 360 245" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
        <defs>
          <radialGradient id={`halo-${sector}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="180" cy="122" r="118" fill={`url(#halo-${sector})`} />
        <circle
          cx="180"
          cy="122"
          r="86"
          fill="#00241c"
          stroke={accentColor}
          strokeWidth="3"
          opacity="0.96"
        />
        <circle
          cx="180"
          cy="122"
          r="98"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.5"
          strokeDasharray="8 8"
          opacity="0.35"
          transform={`rotate(${actionBeat * 45} 180 122)`}
        />

        {sector === 'supermarket' && (
          <g transform={`translate(${(1 - stageEnter) * -32}, 0)`}>
            {/* Shopping Cart */}
            <polygon points="102,98 236,98 218,162 118,162" fill="#059669" />
            <rect x="92" y="88" width="154" height="14" rx="7" fill="#34d399" />
            <path d="M102 94 L86 68 L66 68" stroke="#facc15" strokeWidth="8" fill="none" strokeLinecap="round" />
            <circle cx="132" cy="180" r="14" fill="#facc15" />
            <circle cx="204" cy="180" r="14" fill="#facc15" />
            {/* Product with Barcode + Sweeping Laser Beam */}
            <rect x="136" y="42" width="76" height="54" rx="8" fill="#ffffff" />
            {[0, 9, 16, 26, 34, 44, 52].map((dx, i) => (
              <rect key={i} x={148 + dx} y="52" width="4" height="30" fill="#0f172a" />
            ))}
            <line
              x1="122"
              y1={laserY}
              x2="232"
              y2={laserY}
              stroke="#ef4444"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity={laserActive}
            />
            {/* Causal Scan Check Seal (snaps when beam completes) */}
            <g transform={`translate(244, 54) scale(${confirmPop})`} style={{ transformOrigin: '0px 0px' }}>
              <circle cx="0" cy="0" r="22" fill="#10b981" stroke="#ffffff" strokeWidth="3.5" />
              <path
                d="M-9 0 L-3 6 L10 -7"
                stroke="#ffffff"
                strokeWidth="4.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}

        {sector === 'restaurant' && (
          <g transform={`scale(${stageEnter})`} style={{ transformOrigin: '180px 122px' }}>
            {/* Interactive Dining Table */}
            <ellipse cx="180" cy="166" rx="80" ry="18" fill="#fbbf24" />
            <rect x="172" y="166" width="16" height="34" rx="6" fill="#d97706" />
            <rect x="114" y="148" width="132" height="12" rx="6" fill="#e2e8f0" />
            {/* Lifting Cloche Dome */}
            <g transform={`translate(0, ${clocheLift})`}>
              <path d="M124 148 C124 88, 236 88, 236 148 Z" fill="#f8fafc" stroke="#fbbf24" strokeWidth="4" />
              <circle cx="180" cy="88" r="10" fill="#fbbf24" />
            </g>
            {/* Kitchen Ticket Rising into View */}
            <g transform={`translate(220, ${44 + ticketRise})`} opacity={interpolate(frame, [20, 32], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
              <rect x="0" y="0" width="56" height="64" rx="8" fill="#ffffff" stroke="#006d41" strokeWidth="4" />
              <line x1="12" y1="18" x2="44" y2="18" stroke="#006d41" strokeWidth="4" strokeLinecap="round" />
              <line x1="12" y1="32" x2="36" y2="32" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
              <line x1="12" y1="46" x2="40" y2="46" stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        )}

        {sector === 'pharmacy' && (
          <g transform={`scale(${stageEnter})`} style={{ transformOrigin: '180px 122px' }}>
            {/* Clinical Shield */}
            <path
              d="M180 38 L248 62 L248 122 C248 168 180 202 180 202 C180 202 112 168 112 122 L112 62 Z"
              fill="#0284c7"
              stroke="#e0f2fe"
              strokeWidth="4"
            />
            <rect x="170" y="76" width="20" height="64" rx="6" fill="#ffffff" />
            <rect x="148" y="98" width="64" height="20" rx="6" fill="#ffffff" />
            {/* Scanning Glow Beam */}
            <line
              x1="120"
              y1={64 + actionBeat * 105}
              x2="240"
              y2={64 + actionBeat * 105}
              stroke="#22d3ee"
              strokeWidth="4"
              opacity={frame < 42 ? 0.9 : 0}
            />
            {/* Pill capsule sliding into place */}
            <g transform={`translate(226, 134) rotate(-28) scale(${confirmPop})`}>
              <rect x="0" y="0" width="56" height="26" rx="13" fill="#22d3ee" stroke="#ffffff" strokeWidth="3" />
              <rect x="28" y="0" width="28" height="26" rx="13" fill="#facc15" />
            </g>
          </g>
        )}

        {sector === 'clothing' && (
          <g transform={`scale(${stageEnter})`} style={{ transformOrigin: '180px 122px' }}>
            <path
              d="M180 48 C180 34, 198 34, 198 48 C198 56, 180 60, 180 68"
              stroke="#f472b6"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            <polygon points="180,68 96,112 264,112" fill="none" stroke="#f472b6" strokeWidth="7" strokeLinejoin="round" />
            <path
              d="M126 106 L234 106 L252 134 L228 144 L220 128 L220 194 L140 194 L140 128 L132 144 L108 134 Z"
              fill="#ec4899"
              stroke="#ffffff"
              strokeWidth="3"
            />
            {/* Staggered Size/Color Matrix Swatches */}
            {[
              { cy: 162, fill: '#0f172a', delay: 14 },
              { cy: 192, fill: '#38bdf8', delay: 20 },
            ].map((sw, idx) => {
              const swPop = spring({ frame: frame - sw.delay, fps, config: { damping: 12, stiffness: 170 } });
              return (
                <circle
                  key={idx}
                  cx="116"
                  cy={sw.cy}
                  r="14"
                  fill={sw.fill}
                  stroke="#ffffff"
                  strokeWidth="3"
                  transform={`scale(${swPop})`}
                  style={{ transformOrigin: `116px ${sw.cy}px` }}
                />
              );
            })}
            {/* Barcode Hang Tag Snap */}
            <g transform={`translate(234, 142) scale(${confirmPop})`} style={{ transformOrigin: '22px 29px' }}>
              <rect x="0" y="0" width="44" height="58" rx="7" fill="#ffffff" />
              {[0, 7, 13, 21, 27].map((dx, i) => (
                <rect key={i} x={8 + dx} y="14" width="3.5" height="26" fill="#0f172a" />
              ))}
            </g>
          </g>
        )}

        {sector === 'management' && (
          <g transform={`scale(${stageEnter})`} style={{ transformOrigin: '180px 122px' }}>
            <rect x="98" y="66" width="164" height="114" rx="14" fill="#ffffff" stroke="#60a5fa" strokeWidth="4" />
            {[
              { x: 118, h: 34, fill: '#60a5fa', d: 10 },
              { x: 150, h: 54, fill: '#3b82f6', d: 14 },
              { x: 182, h: 74, fill: '#006d41', d: 18 },
              { x: 214, h: 86, fill: '#10b981', d: 22 },
            ].map((b, i) => {
              const bh = interpolate(frame, [b.d, b.d + 20], [0, b.h], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.bezier(0.22, 1, 0.36, 1),
              });
              return <rect key={i} x={b.x} y={166 - bh} width="22" height={bh} rx="4" fill={b.fill} />;
            })}
            {/* Verified Lock Seal Snaps Cleanly After Chart Finishes */}
            <g transform={`translate(250, 70) scale(${confirmPop})`} style={{ transformOrigin: '0px 0px' }}>
              <circle cx="0" cy="0" r="24" fill="#006d41" stroke="#ffffff" strokeWidth="4" />
              <path
                d="M-10 0 L-3 7 L12 -8"
                stroke="#ffffff"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
