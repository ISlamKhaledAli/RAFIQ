export type AdSector = 'supermarket' | 'restaurant' | 'pharmacy' | 'clothing' | 'management';

export interface AdScene {
  id: string;
  durationInFrames: number;
  badgeText: string;
  headlineAr: string;
  subheadlineAr: string;
  videoSrc: string;
  startFromFrame?: number;
  /** Video playback speed inside AppMockupFrame (e.g. 0.68 plays slower & easier to follow) */
  playbackRate?: number;
  /** Viewport fit: 'contain' keeps wide modals edge-to-edge; 'cover' fills tall frame */
  fitMode?: 'contain' | 'cover';
  zoomFrom?: number;
  zoomTo?: number;
  focalX?: number;
  focalY?: number;
  calloutAr?: string;
  calloutSubAr?: string;
  calloutX?: number;
  calloutY?: number;
  highlights?: string[];
  sfxName?: 'beep' | 'kaching' | 'printer' | 'click' | 'chime' | 'ding' | 'switch';
  sfxDelayFrames?: number;
  /** Calm Egyptian narration track relative to public/ (e.g. 'vo_egy/sm1_s1.mp3') */
  voiceoverSrc?: string;
}

export type ShortAdProps = {
  id: string;
  title: string;
  sector: AdSector;
  hookAr: string;
  hookSubAr: string;
  hookPainLabel?: string;
  hookGainLabel?: string;
  hookPainBullets?: string[];
  hookDurationInFrames?: number;
  hookVoiceoverSrc?: string;
  scenes: AdScene[];
  ctaHeadlineAr: string;
  ctaSubheadlineAr: string;
  outroDurationInFrames?: number;
  outroVoiceoverSrc?: string;
  proVoiceoverSrc?: string;
  bgMusicVolume?: number;
};
