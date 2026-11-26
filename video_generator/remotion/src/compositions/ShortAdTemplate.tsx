import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { slide } from '@remotion/transitions/slide';
import { ShortAdProps } from '../types';
import { FontLoader } from '../components/FontLoader';
import { SectorHookVisual } from '../components/SectorHookVisual';
import { KineticTypography } from '../components/KineticTypography';
import { AppMockupFrame } from '../components/AppMockupFrame';
import { BrandingOutro } from '../components/BrandingOutro';

export const TRANSITION_FRAMES = 14;

/** Smooth 2-frame fade-in & 4-frame fade-out audio envelope prevents clip-boundary clicks/pops */
const voEnvelope = (durationInFrames: number) => (f: number) => {
  const fin = interpolate(f, [0, 2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fout = interpolate(f, [Math.max(2, durationInFrames - 4), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return Math.min(fin, fout);
};

export const calcCampaignDurationFrames = (campaign: ShortAdProps): number => {
  const hookFrames = campaign.hookDurationInFrames ?? 120;
  const outroFrames = campaign.outroDurationInFrames ?? 135;
  const scenesFrames = campaign.scenes.reduce((sum, s) => sum + s.durationInFrames, 0);
  const transitionsCount = campaign.scenes.length + 1;
  return Math.max(
    120,
    hookFrames + scenesFrames + outroFrames - transitionsCount * TRANSITION_FRAMES
  );
};

export const ShortAdTemplate: React.FC<ShortAdProps> = ({
  sector,
  hookAr,
  hookSubAr,
  hookPainLabel,
  hookGainLabel,
  hookPainBullets = [],
  hookDurationInFrames = 120,
  hookVoiceoverSrc,
  scenes,
  ctaHeadlineAr,
  ctaSubheadlineAr,
  outroDurationInFrames = 135,
  outroVoiceoverSrc,
  proVoiceoverSrc,
  bgMusicVolume,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;

  const sectorColors: Record<string, string> = {
    supermarket: '#00e599',
    restaurant: '#fbbf24',
    pharmacy: '#22d3ee',
    clothing: '#f472b6',
    management: '#60a5fa',
  };

  const sectorLabels: Record<string, string> = {
    supermarket: 'رفيق للسوبرماركت والبقالة',
    restaurant: 'رفيق للمطاعم والكافيهات',
    pharmacy: 'رفيق للصيدليات والمراكز الطبية',
    clothing: 'رفيق لمحلات الملابس والأحذية',
    management: 'رفيق لإدارة المتاجر والمالية',
  };

  const accentColor = sectorColors[sector] || '#00e599';
  const sectorTag = sectorLabels[sector] || 'رفيق لنقاط البيع';

  // Intentional subtle ambient camera light sweep across total film arc (not oscillatory wobble)
  const bgSweep = interpolate(frame, [0, Math.max(1, durationInFrames)], [38, 62], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  const hasNarration =
    Boolean(proVoiceoverSrc) ||
    Boolean(hookVoiceoverSrc) ||
    Boolean(outroVoiceoverSrc) ||
    scenes.some((s) => Boolean(s.voiceoverSrc));

  const resolvedMusicVolume = bgMusicVolume ?? (hasNarration ? 0.22 : 0.78);

  const transitionFrames: number[] = [];
  let cursor = hookDurationInFrames - TRANSITION_FRAMES;
  transitionFrames.push(Math.max(0, cursor));
  for (let i = 0; i < scenes.length; i++) {
    cursor += scenes[i].durationInFrames - TRANSITION_FRAMES;
    transitionFrames.push(Math.max(0, cursor));
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#001711',
        backgroundImage: `radial-gradient(circle at 50% ${bgSweep}%, #003a2e 0%, #00140f 100%)`,
        overflow: 'hidden',
        fontFamily: "'Cairo', system-ui, sans-serif",
      }}
    >
      <FontLoader />

      {/* Warm Calm Emotional Background Music Track */}
      <Audio src={staticFile('sfx/bg_music_warm.mp3')} volume={resolvedMusicVolume} loop />

      {/* Optional single-file Studio VO */}
      {proVoiceoverSrc && (
        <Audio src={staticFile(proVoiceoverSrc)} volume={voEnvelope(durationInFrames)} />
      )}

      {/* Transition Whoosh Accents aligned strictly to current flow */}
      {transitionFrames.map((startF, idx) => (
        <Sequence key={`tr-sfx-${idx}`} from={startF} durationInFrames={24}>
          <Audio
            src={staticFile(idx % 2 === 0 ? 'sfx/whoosh.wav' : 'sfx/whip.wav')}
            volume={hasNarration ? 0.26 : 0.45}
          />
        </Sequence>
      ))}

      <Sequence from={3} durationInFrames={20}>
        <Audio src={staticFile('sfx/switch.wav')} volume={0.28} />
      </Sequence>

      {/* Atmospheric Spotlight Aura */}
      <div
        style={{
          position: 'absolute',
          top: '8%',
          left: '5%',
          width: 440,
          height: 440,
          borderRadius: '50%',
          backgroundColor: accentColor,
          filter: 'blur(160px)',
          opacity: 0.14,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '10%',
          right: '5%',
          width: 480,
          height: 480,
          borderRadius: '50%',
          backgroundColor: '#006d41',
          filter: 'blur(165px)',
          opacity: 0.2,
          pointerEvents: 'none',
        }}
      />

      <TransitionSeries>
        {/* PHASE 1: OFFICIAL BRAND + CAUSAL VECTOR HOOK */}
        <TransitionSeries.Sequence durationInFrames={hookDurationInFrames}>
          {hookVoiceoverSrc && (
            <Sequence from={6} durationInFrames={Math.max(1, hookDurationInFrames - 6)}>
              <Audio
                src={staticFile(hookVoiceoverSrc)}
                volume={voEnvelope(Math.max(1, hookDurationInFrames - 6))}
              />
            </Sequence>
          )}
          <AbsoluteFill
            style={{
              backgroundColor: '#001711',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SectorHookVisual
              sector={sector}
              sectorTag={sectorTag}
              hookAr={hookAr}
              hookSubAr={hookSubAr}
              painLabel={hookPainLabel}
              gainLabel={hookGainLabel}
              painBullets={hookPainBullets}
              accentColor={accentColor}
              isVertical={isVertical}
            />
          </AbsoluteFill>
        </TransitionSeries.Sequence>

        {/* PHASE 2: NARRATED SLOW-PACE APP WALKTHROUGH SCENES (Unified RTL Current) */}
        {scenes.map((scene) => {
          const footerPills =
            scene.highlights && scene.highlights.length > 0
              ? scene.highlights
              : ['شاشة حقيقية من البرنامج', 'شغال بدون نت', 'رخصة مدى الحياة'];

          const voDur = Math.max(1, scene.durationInFrames - 10);

          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Transition
                presentation={slide({ direction: 'from-left' })}
                timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
              />
              <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
                {scene.voiceoverSrc && (
                  <Sequence from={8} durationInFrames={voDur}>
                    <Audio src={staticFile(scene.voiceoverSrc)} volume={voEnvelope(voDur)} />
                  </Sequence>
                )}

                {scene.sfxName && (
                  <Sequence from={scene.sfxDelayFrames ?? 22} durationInFrames={45}>
                    <Audio
                      src={staticFile(`sfx/${scene.sfxName}.wav`)}
                      volume={hasNarration ? 0.34 : 0.6}
                    />
                  </Sequence>
                )}

                <AbsoluteFill
                  style={{
                    backgroundColor: '#001711',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: isVertical ? 'space-between' : 'center',
                    padding: isVertical ? '58px 18px 42px 18px' : '22px 40px',
                    gap: isVertical ? 14 : 16,
                  }}
                >
                  <div style={{ width: '100%', flexShrink: 0 }}>
                    <KineticTypography
                      badge={scene.badgeText}
                      text={scene.headlineAr}
                      subtext={scene.subheadlineAr}
                      accentColor={accentColor}
                      size="compact"
                      delay={2}
                    />
                  </div>

                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <AppMockupFrame
                      videoSrc={staticFile(scene.videoSrc)}
                      startFromFrame={scene.startFromFrame || 0}
                      playbackRate={scene.playbackRate ?? 0.72}
                      fitMode="contain"
                      zoomFrom={scene.zoomFrom ?? 1.0}
                      zoomTo={scene.zoomTo ?? 1.16}
                      focalX={scene.focalX ?? 50}
                      focalY={scene.focalY ?? 50}
                      calloutAr={scene.calloutAr}
                      calloutSubAr={scene.calloutSubAr}
                      calloutX={scene.calloutX}
                      calloutY={scene.calloutY}
                      accentColor={accentColor}
                      isVertical={isVertical}
                    />
                  </div>

                  {isVertical && (
                    <div
                      style={{
                        width: 1042,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 16,
                        direction: 'rtl',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'center',
                          gap: 10,
                          flexWrap: 'wrap',
                        }}
                      >
                        {footerPills.map((pill, pIdx) => (
                          <div
                            key={pIdx}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 8,
                              backgroundColor: 'rgba(0, 38, 30, 0.92)',
                              border: `1.5px solid ${accentColor}77`,
                              color: '#ecfdf5',
                              fontSize: 20,
                              fontWeight: 800,
                              padding: '9px 20px',
                              borderRadius: 9999,
                              boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
                            }}
                          >
                            <CheckCircle2 size={18} color={accentColor} strokeWidth={2.5} />
                            <span>{pill}</span>
                          </div>
                        ))}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '0 6px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Img
                              src={staticFile('brand/rafiq-logo-darkbg.png')}
                              style={{ width: 26, height: 26, objectFit: 'contain' }}
                            />
                            <span style={{ color: '#ffffff', fontSize: 23, fontWeight: 900 }}>
                              رفيق POS
                            </span>
                          </div>
                          <span style={{ color: accentColor, fontSize: 19, fontWeight: 800 }}>
                            {sectorTag}
                          </span>
                        </div>
                        <div
                          style={{
                            width: '100%',
                            height: 9,
                            borderRadius: 9999,
                            backgroundColor: 'rgba(255,255,255,0.14)',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${progressPct}%`,
                              height: '100%',
                              backgroundColor: accentColor,
                              borderRadius: 9999,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </AbsoluteFill>
              </TransitionSeries.Sequence>
            </React.Fragment>
          );
        })}

        {/* PHASE 3: OFFICIAL BRAND CTA OUTRO (Continuous RTL current) */}
        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-left' })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />
        <TransitionSeries.Sequence durationInFrames={outroDurationInFrames}>
          {outroVoiceoverSrc && (
            <Sequence from={6} durationInFrames={Math.max(1, outroDurationInFrames - 6)}>
              <Audio
                src={staticFile(outroVoiceoverSrc)}
                volume={voEnvelope(Math.max(1, outroDurationInFrames - 6))}
              />
            </Sequence>
          )}
          <Sequence from={10} durationInFrames={40}>
            <Audio src={staticFile('sfx/ding.wav')} volume={0.38} />
          </Sequence>
          <BrandingOutro
            headlineAr={ctaHeadlineAr}
            subheadlineAr={ctaSubheadlineAr}
            accentColor={accentColor}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
