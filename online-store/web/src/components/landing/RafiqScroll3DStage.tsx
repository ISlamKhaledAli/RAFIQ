import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { HERO_POS_SCREENS, type SectorSpec } from './landingData';
import {
  INITIAL_SYNC_LAB_ITEMS,
  drawPhoneStoreCanvas,
  drawPosMonitorCanvas,
  formatSyncEgp,
  preloadSyncThumbs,
  type SyncLabState,
} from './syncScreenRenderer';

const SYNC_EVENTS = [
  'تم تحديث سعر الصنف أونلاين فوراً: شاي العروسة 250 جم (55.00 ج.م)',
  'اتحفظت فاتورة المحل #1044 واتخصم الرصيد من المتجر تلقائياً',
  'أوردر أونلاين جديد (#812) وصل على شاشة الكاشير جاهز للتجهيز',
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function sineInOut(x: number): number {
  const t = clamp01(x);
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  return shape;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 64, 12, 128, 64, 118);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    g.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createGlassSheenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 0.16)');
    g.addColorStop(0.28, 'rgba(255, 255, 255, 0.06)');
    g.addColorStop(0.45, 'rgba(255, 255, 255, 0.0)');
    g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

interface WorldRect {
  x: number;
  y: number;
  w: number;
  h: number;
  rect: DOMRect;
}

function domRectToWorld(
  el: HTMLElement | null,
  vw: number,
  vh: number,
  worldW: number,
  worldH: number
): WorldRect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  const cxPx = r.left + r.width * 0.5 - vw * 0.5;
  const cyPx = -(r.top + r.height * 0.5 - vh * 0.5);
  return {
    x: (cxPx / Math.max(1, vw)) * worldW,
    y: (cyPx / Math.max(1, vh)) * worldH,
    w: (r.width / Math.max(1, vw)) * worldW,
    h: (r.height / Math.max(1, vh)) * worldH,
    rect: r,
  };
}

interface Rafiq3DContextValue {
  webglActive: boolean;
  heroWellRef: React.RefObject<HTMLDivElement | null>;
  syncStageRef: React.RefObject<HTMLDivElement | null>;
  syncPosRef: React.RefObject<HTMLDivElement | null>;
  syncPhoneRef: React.RefObject<HTMLDivElement | null>;
  sectorWellRef: React.RefObject<HTMLDivElement | null>;
  activeScreenId: SectorSpec['id'];
  setActiveScreenId: (id: SectorSpec['id'], opts?: { burst?: boolean }) => void;
  syncPulseCount: number;
  syncNotice: string | null;
  isRotatedAway: boolean;
  triggerSyncPulse: () => void;
  resetView: () => void;
  bindDragSurface: {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerLeave: () => void;
  };
  syncLabState: SyncLabState;
  selectSyncItem: (id: string) => void;
  sellSyncOne: () => void;
  bumpSyncPrice: () => void;
  resetSyncLab: () => void;
}

const INITIAL_SYNC_STATE: SyncLabState = {
  items: INITIAL_SYNC_LAB_ITEMS,
  selectedId: INITIAL_SYNC_LAB_ITEMS[0].id,
  syncStep: 0,
  lastEventText: 'جاهز: اختار صنف وجرّب حركة بيع أو تغيير سعر فوق الشاشة 3D',
  soldCountToday: 12,
};

const Rafiq3DContext = createContext<Rafiq3DContextValue | null>(null);

export const useRafiq3D = (): Rafiq3DContextValue => {
  const ctx = useContext(Rafiq3DContext);
  if (!ctx) {
    throw new Error('useRafiq3D must be used inside RafiqScroll3DProvider');
  }
  return ctx;
};

export interface RafiqScroll3DProviderProps {
  children: React.ReactNode;
  onSceneReady?: () => void;
}

export const RafiqScroll3DProvider: React.FC<RafiqScroll3DProviderProps> = ({
  children,
  onSceneReady,
}) => {
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const heroWellRef = useRef<HTMLDivElement>(null);
  const syncStageRef = useRef<HTMLDivElement>(null);
  const syncPosRef = useRef<HTMLDivElement>(null);
  const syncPhoneRef = useRef<HTMLDivElement>(null);
  const sectorWellRef = useRef<HTMLDivElement>(null);

  const onSceneReadyRef = useRef<(() => void) | undefined>(onSceneReady);
  onSceneReadyRef.current = onSceneReady;
  const reportedReadyRef = useRef<boolean>(false);
  const fireSceneReadyOnce = useCallback(() => {
    if (reportedReadyRef.current) return;
    reportedReadyRef.current = true;
    if (onSceneReadyRef.current) {
      onSceneReadyRef.current();
    }
  }, []);

  const [activeScreenId, setActiveScreenIdState] = useState<SectorSpec['id']>('supermarket');
  const [webglReady, setWebglReady] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [syncPulseCount, setSyncPulseCount] = useState<number>(0);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [isRotatedAway, setIsRotatedAway] = useState<boolean>(false);
  const [syncLabState, setSyncLabState] = useState<SyncLabState>(INITIAL_SYNC_STATE);

  const screenChangeRef = useRef<(url: string, withBurst: boolean) => void>(() => {});
  const burstRef = useRef<() => void>(() => {});
  const resetViewRef = useRef<() => void>(() => {});
  const redrawSyncTexturesRef = useRef<(st: SyncLabState) => void>(() => {});
  const latestSyncStateRef = useRef<SyncLabState>(syncLabState);
  latestSyncStateRef.current = syncLabState;

  const pointerApiRef = useRef<{
    down: (cx: number, cy: number, isTouch: boolean, captureFn: () => void) => void;
    move: (cx: number, cy: number, rect: DOMRect, isTouch: boolean, captureFn: () => void) => void;
    up: () => void;
    leave: () => void;
  }>({
    down: () => {},
    move: () => {},
    up: () => {},
    leave: () => {},
  });

  const noticeTimerRef = useRef<number | null>(null);
  const syncTimersRef = useRef<number[]>([]);
  const lastImageRef = useRef<string>(HERO_POS_SCREENS[0].image);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    redrawSyncTexturesRef.current(syncLabState);
  }, [syncLabState]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
      syncTimersRef.current.forEach(t => window.clearTimeout(t));
    };
  }, []);

  const showNotice = useCallback((msg: string) => {
    setSyncNotice(msg);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setSyncNotice(null), 3600);
  }, []);

  const runSyncStepSequence = useCallback(() => {
    syncTimersRef.current.forEach(t => window.clearTimeout(t));
    syncTimersRef.current = [];
    burstRef.current();
    syncTimersRef.current.push(
      window.setTimeout(() => setSyncLabState(s => ({ ...s, syncStep: 2 })), 240),
      window.setTimeout(() => setSyncLabState(s => ({ ...s, syncStep: 3 })), 520),
      window.setTimeout(() => setSyncLabState(s => ({ ...s, syncStep: 0 })), 1400)
    );
  }, []);

  const selectSyncItem = useCallback((id: string) => {
    setSyncLabState(prev => {
      const target = prev.items.find(it => it.id === id) || prev.items[0];
      return {
        ...prev,
        selectedId: id,
        lastEventText: `تم فتح "${target.name}" على شاشة الكاشير والموبايل معاً`,
      };
    });
  }, []);

  const sellSyncOne = useCallback(() => {
    setSyncLabState(prev => {
      const target = prev.items.find(it => it.id === prev.selectedId) || prev.items[0];
      if (target.stock <= 0) {
        return {
          ...prev,
          syncStep: 1,
          lastEventText: `"${target.name}" خلص من المخزن واتوقف أونلاين`,
        };
      }
      const nextStock = target.stock - 1;
      return {
        ...prev,
        syncStep: 1,
        soldCountToday: prev.soldCountToday + 1,
        items: prev.items.map(it => (it.id === target.id ? { ...it, stock: nextStock } : it)),
        lastEventText: `اتباع 1 ${target.unit} من "${target.shortName}" والرصيد اتحدث لـ ${nextStock}`,
      };
    });
    runSyncStepSequence();
  }, [runSyncStepSequence]);

  const bumpSyncPrice = useCallback(() => {
    setSyncLabState(prev => {
      const target = prev.items.find(it => it.id === prev.selectedId) || prev.items[0];
      const nextPrice = target.pricePiasters + 500;
      return {
        ...prev,
        syncStep: 1,
        items: prev.items.map(it =>
          it.id === target.id ? { ...it, pricePiasters: nextPrice } : it
        ),
        lastEventText: `سعر "${target.shortName}" اتحدث أونلاين لـ ${formatSyncEgp(nextPrice)} ج.م`,
      };
    });
    runSyncStepSequence();
  }, [runSyncStepSequence]);

  const resetSyncLab = useCallback(() => {
    setSyncLabState({
      ...INITIAL_SYNC_STATE,
      syncStep: 1,
      lastEventText: 'تمت إعادة ضبط الأسعار والمخزون على الشاشتين',
    });
    runSyncStepSequence();
  }, [runSyncStepSequence]);

  const setActiveScreenId = useCallback(
    (id: SectorSpec['id'], opts?: { burst?: boolean }) => {
      setActiveScreenIdState(id);
      const found = HERO_POS_SCREENS.find(s => s.id === id) || HERO_POS_SCREENS[0];
      const shouldBurst = opts?.burst ?? true;
      if (found.image !== lastImageRef.current) {
        lastImageRef.current = found.image;
        screenChangeRef.current(found.image, shouldBurst);
      } else if (shouldBurst) {
        burstRef.current();
      }
      if (shouldBurst) {
        setSyncPulseCount(c => c + 1);
        showNotice(`تم فتح شاشة ${found.label} وتحديث العرض المباشر`);
      }
    },
    [showNotice]
  );

  const triggerSyncPulse = useCallback(() => {
    burstRef.current();
    setSyncPulseCount(c => {
      const next = c + 1;
      showNotice(SYNC_EVENTS[(next - 1) % SYNC_EVENTS.length]);
      return next;
    });
  }, [showNotice]);

  const resetView = useCallback(() => resetViewRef.current(), []);

  const bindDragSurface = useMemo(
    () => ({
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        const el = e.currentTarget;
        const pid = e.pointerId;
        const isTouch = e.pointerType === 'touch';
        const captureFn = () => {
          try {
            if (!el.hasPointerCapture(pid)) {
              el.setPointerCapture(pid);
            }
          } catch {
            // Ignore
          }
        };
        pointerApiRef.current.down(e.clientX, e.clientY, isTouch, captureFn);
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        const el = e.currentTarget;
        const pid = e.pointerId;
        const isTouch = e.pointerType === 'touch';
        const captureFn = () => {
          try {
            if (!el.hasPointerCapture(pid)) {
              el.setPointerCapture(pid);
            }
          } catch {
            // Ignore
          }
        };
        pointerApiRef.current.move(e.clientX, e.clientY, el.getBoundingClientRect(), isTouch, captureFn);
      },
      onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
        pointerApiRef.current.up();
      },
      onPointerCancel: () => pointerApiRef.current.up(),
      onPointerLeave: () => pointerApiRef.current.leave(),
    }),
    []
  );

  const webglActive = !reducedMotion && webglReady;

  useEffect(() => {
    if (!webglActive) {
      fireSceneReadyOnce();
    }
  }, [webglActive, fireSceneReadyOnce]);

  useEffect(() => {
    const wrap = canvasWrapRef.current;
    if (!wrap || !webglActive) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      fireSceneReadyOnce();
      return;
    }

    const fov = 34;
    const camZ = 10;
    let vw = Math.max(320, wrap.clientWidth || window.innerWidth);
    let vh = Math.max(320, wrap.clientHeight || window.innerHeight);

    const resolveDpr = (width: number) => {
      const rawDpr = window.devicePixelRatio || 1;
      return width >= 1024
        ? Math.min(Math.max(rawDpr, 1.75), 2)
        : Math.min(Math.max(rawDpr, 1.35), 1.65);
    };

    renderer.setPixelRatio(resolveDpr(vw));
    renderer.setSize(vw, vh, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    wrap.innerHTML = '';
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, vw / vh, 0.1, 60);
    camera.position.set(0, 0, camZ);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xd9ebe4, 1.25);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4, 5.5, 6);
    scene.add(keyLight);

    const rearRimLight = new THREE.DirectionalLight(0xbbf7d0, 2.2);
    rearRimLight.position.set(2, 3.5, -6);
    scene.add(rearRimLight);

    const emeraldRim = new THREE.PointLight(0x28c78a, 3.2, 24);
    emeraldRim.position.set(-5, 2, 4);
    scene.add(emeraldRim);

    const goldRim = new THREE.PointLight(0xced46a, 2.2, 24);
    goldRim.position.set(5, -1, 4);
    scene.add(goldRim);

    const loader = new THREE.TextureLoader();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const loadedTextures = new Map<string, THREE.Texture>();

    const shadowTex = createContactShadowTexture();
    const glassSheenTex = createGlassSheenTexture();

    let heroPosLoaded = false;
    let heroPhoneLoaded = false;
    let firstFrameDrawn = false;
    const maybeNotifySceneReady = () => {
      if (heroPosLoaded && heroPhoneLoaded && firstFrameDrawn) {
        fireSceneReadyOnce();
      }
    };
    const readyFallbackTimer = window.setTimeout(() => {
      fireSceneReadyOnce();
    }, 1250);

    const loadScreenTexture = (url: string, onSettled?: () => void): THREE.Texture => {
      const cached = loadedTextures.get(url);
      if (cached) {
        if (onSettled) onSettled();
        return cached;
      }
      let settled = false;
      const settleOnce = () => {
        if (settled) return;
        settled = true;
        if (onSettled) onSettled();
      };
      const tex = loader.load(url, settleOnce, undefined, settleOnce);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      loadedTextures.set(url, tex);
      return tex;
    };

    let activeWebpPosTex = loadScreenTexture(lastImageRef.current, () => {
      heroPosLoaded = true;
      maybeNotifySceneReady();
    });
    const mobileHeroTex = loadScreenTexture('/showcase/store-mobile.webp', () => {
      heroPhoneLoaded = true;
      maybeNotifySceneReady();
    });
    HERO_POS_SCREENS.forEach(s => loadScreenTexture(s.image));

    // Live Dynamic Sync Lab Textures (Drawn at Crisp 2x High-DPI Canvas Resolution)
    const posSyncCanvas = document.createElement('canvas');
    posSyncCanvas.width = 1280;
    posSyncCanvas.height = 800;
    const posSyncCtx = posSyncCanvas.getContext('2d');
    const posSyncTex = new THREE.CanvasTexture(posSyncCanvas);
    posSyncTex.colorSpace = THREE.SRGBColorSpace;
    posSyncTex.anisotropy = maxAniso;
    posSyncTex.generateMipmaps = true;
    posSyncTex.minFilter = THREE.LinearMipmapLinearFilter;
    posSyncTex.magFilter = THREE.LinearFilter;

    const phoneSyncCanvas = document.createElement('canvas');
    phoneSyncCanvas.width = 560;
    phoneSyncCanvas.height = 1160;
    const phoneSyncCtx = phoneSyncCanvas.getContext('2d');
    const phoneSyncTex = new THREE.CanvasTexture(phoneSyncCanvas);
    phoneSyncTex.colorSpace = THREE.SRGBColorSpace;
    phoneSyncTex.anisotropy = maxAniso;
    phoneSyncTex.generateMipmaps = true;
    phoneSyncTex.minFilter = THREE.LinearMipmapLinearFilter;
    phoneSyncTex.magFilter = THREE.LinearFilter;

    let thumbCache: Map<string, HTMLImageElement> = new Map();
    const redrawLiveSyncCanvases = (st: SyncLabState) => {
      if (posSyncCtx) {
        drawPosMonitorCanvas(posSyncCtx, 1280, 800, st, thumbCache);
        posSyncTex.needsUpdate = true;
      }
      if (phoneSyncCtx) {
        drawPhoneStoreCanvas(phoneSyncCtx, 560, 1160, st, thumbCache);
        phoneSyncTex.needsUpdate = true;
      }
    };
    thumbCache = preloadSyncThumbs(() => redrawLiveSyncCanvases(latestSyncStateRef.current));
    redrawLiveSyncCanvases(latestSyncStateRef.current);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => redrawLiveSyncCanvases(latestSyncStateRef.current));
    }
    redrawSyncTexturesRef.current = redrawLiveSyncCanvases;

    // =========================================================================
    // 1. DESKTOP POS MONITOR RIG
    // =========================================================================
    const posRoot = new THREE.Group();
    scene.add(posRoot);

    const posInner = new THREE.Group();
    posInner.position.set(0, 0.22, 0);
    posRoot.add(posInner);

    const chassisGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(3.62, 2.34, 0.14), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.025,
      bevelSegments: 4,
    });
    chassisGeo.center();
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x163229,
      roughness: 0.26,
      metalness: 0.72,
    });
    posInner.add(new THREE.Mesh(chassisGeo, chassisMat));

    const bezelGeo = new THREE.PlaneGeometry(3.46, 2.18);
    const bezelMat = new THREE.MeshBasicMaterial({ color: 0x050e0b });
    const posBezel = new THREE.Mesh(bezelGeo, bezelMat);
    posBezel.position.z = 0.069;
    posInner.add(posBezel);

    const posScreenGeo = new THREE.PlaneGeometry(3.38, 2.11);
    const posScreenMat = new THREE.MeshBasicMaterial({
      map: activeWebpPosTex,
      toneMapped: false,
    });
    const posScreen = new THREE.Mesh(posScreenGeo, posScreenMat);
    posScreen.position.z = 0.073;
    posInner.add(posScreen);

    const sheenMat = new THREE.MeshBasicMaterial({
      map: glassSheenTex,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const posSheen = new THREE.Mesh(posScreenGeo, sheenMat);
    posSheen.position.z = 0.075;
    posInner.add(posSheen);

    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const posShadowGeo = new THREE.PlaneGeometry(2.6, 0.95);
    const posShadow = new THREE.Mesh(posShadowGeo, shadowMat);
    posShadow.rotation.x = -Math.PI / 2;
    posShadow.position.set(0, -1.76, 0.04);
    posInner.add(posShadow);

    const rearPanelGeo = new THREE.PlaneGeometry(3.32, 2.04);
    const rearPanelMat = new THREE.MeshStandardMaterial({
      color: 0x1d4538,
      roughness: 0.36,
      metalness: 0.52,
    });
    const rearPanel = new THREE.Mesh(rearPanelGeo, rearPanelMat);
    rearPanel.rotation.y = Math.PI;
    rearPanel.position.z = -0.069;
    posInner.add(rearPanel);

    const standMat = new THREE.MeshStandardMaterial({
      color: 0x245243,
      roughness: 0.25,
      metalness: 0.78,
    });
    const vesaHubGeo = new THREE.BoxGeometry(0.76, 0.62, 0.045);
    const vesaHub = new THREE.Mesh(vesaHubGeo, standMat);
    vesaHub.position.set(0, -0.2, -0.09);
    posInner.add(vesaHub);

    const ventGeo = new THREE.BoxGeometry(1.75, 0.028, 0.015);
    const ventMat = new THREE.MeshStandardMaterial({
      color: 0x3b7d68,
      roughness: 0.28,
      metalness: 0.75,
    });
    for (let v = 0; v < 4; v++) {
      const vm = new THREE.Mesh(ventGeo, ventMat);
      vm.position.set(0, 0.42 + v * 0.11, -0.076);
      posInner.add(vm);
    }

    const ledGeo = new THREE.BoxGeometry(0.45, 0.02, 0.01);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x5fbfa2 });
    const ledStrip = new THREE.Mesh(ledGeo, ledMat);
    ledStrip.position.set(0, -1.11, 0.072);
    posInner.add(ledStrip);

    const rearLedGeo = new THREE.BoxGeometry(0.88, 0.022, 0.012);
    const rearLedMat = new THREE.MeshBasicMaterial({ color: 0xced46a });
    const rearLedStrip = new THREE.Mesh(rearLedGeo, rearLedMat);
    rearLedStrip.position.set(0, -0.78, -0.076);
    posInner.add(rearLedStrip);

    const neckGeo = new THREE.BoxGeometry(0.32, 0.72, 0.09);
    const standNeck = new THREE.Mesh(neckGeo, standMat);
    standNeck.position.set(0, -1.36, -0.06);
    standNeck.rotation.x = 0.12;
    posInner.add(standNeck);

    const baseGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.36, 0.68, 0.1), {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
    baseGeo.center();
    const standBase = new THREE.Mesh(baseGeo, standMat);
    standBase.rotation.x = Math.PI / 2;
    standBase.position.set(0, -1.72, 0.05);
    posInner.add(standBase);

    // =========================================================================
    // 2. STOREFRONT SMARTPHONE RIG
    // =========================================================================
    const phoneRoot = new THREE.Group();
    scene.add(phoneRoot);

    const phoneBodyGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.16, 2.34, 0.16), {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 4,
    });
    phoneBodyGeo.center();
    const phoneBodyMat = new THREE.MeshStandardMaterial({
      color: 0x1a3b30,
      roughness: 0.22,
      metalness: 0.82,
    });
    phoneRoot.add(new THREE.Mesh(phoneBodyGeo, phoneBodyMat));

    const phoneBezelGeo = new THREE.PlaneGeometry(1.06, 2.22);
    const phoneBezel = new THREE.Mesh(phoneBezelGeo, bezelMat);
    phoneBezel.position.z = 0.061;
    phoneRoot.add(phoneBezel);

    const phoneScreenGeo = new THREE.PlaneGeometry(1.02, 2.14);
    const phoneScreenMat = new THREE.MeshBasicMaterial({
      map: mobileHeroTex,
      toneMapped: false,
    });
    const phoneScreen = new THREE.Mesh(phoneScreenGeo, phoneScreenMat);
    phoneScreen.position.z = 0.065;
    phoneRoot.add(phoneScreen);

    const phoneSheen = new THREE.Mesh(phoneScreenGeo, sheenMat);
    phoneSheen.position.z = 0.067;
    phoneRoot.add(phoneSheen);

    const islandGeo = new THREE.PlaneGeometry(0.24, 0.045);
    const island = new THREE.Mesh(islandGeo, bezelMat);
    island.position.set(0, 1.01, 0.068);
    phoneRoot.add(island);

    const phoneShadowGeo = new THREE.PlaneGeometry(1.35, 0.65);
    const phoneShadow = new THREE.Mesh(phoneShadowGeo, shadowMat);
    phoneShadow.rotation.x = -Math.PI / 2;
    phoneShadow.position.set(0, -1.36, 0);
    phoneRoot.add(phoneShadow);

    const phoneBackGeo = new THREE.PlaneGeometry(1.04, 2.18);
    const phoneBackMat = new THREE.MeshStandardMaterial({
      color: 0x1a3f33,
      roughness: 0.32,
      metalness: 0.58,
    });
    const phoneBack = new THREE.Mesh(phoneBackGeo, phoneBackMat);
    phoneBack.rotation.y = Math.PI;
    phoneBack.position.z = -0.061;
    phoneRoot.add(phoneBack);

    const camBumpGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.42, 0.54, 0.08), {
      depth: 0.025,
      bevelEnabled: false,
    });
    camBumpGeo.center();
    const camBumpMat = new THREE.MeshStandardMaterial({
      color: 0x05110d,
      roughness: 0.2,
      metalness: 0.85,
    });
    const camBump = new THREE.Mesh(camBumpGeo, camBumpMat);
    camBump.position.set(0.24, 0.72, -0.072);
    phoneRoot.add(camBump);

    const lensRingGeo = new THREE.CylinderGeometry(0.078, 0.078, 0.022, 20);
    const lensRingMat = new THREE.MeshStandardMaterial({
      color: 0xced46a,
      roughness: 0.22,
      metalness: 0.9,
    });
    const lensA = new THREE.Mesh(lensRingGeo, lensRingMat);
    lensA.rotation.x = Math.PI / 2;
    lensA.position.set(0.32, 0.83, -0.088);
    phoneRoot.add(lensA);

    const lensB = new THREE.Mesh(lensRingGeo, lensRingMat);
    lensB.rotation.x = Math.PI / 2;
    lensB.position.set(0.32, 0.61, -0.088);
    phoneRoot.add(lensB);

    // =========================================================================
    // 3. SYNC BEADS + BURST ORB + IMPACT RING
    // =========================================================================
    const syncGroup = new THREE.Group();
    scene.add(syncGroup);

    const PULSE_COUNT = 14;
    const beadGeo = new THREE.SphereGeometry(0.038, 10, 10);
    const emeraldBeadMat = new THREE.MeshBasicMaterial({ color: 0x5fbfa2, transparent: true, opacity: 1 });
    const goldBeadMat = new THREE.MeshBasicMaterial({ color: 0xced46a, transparent: true, opacity: 1 });
    const pulseBeads: Array<{ mesh: THREE.Mesh; offset: number; isGold: boolean }> = [];

    for (let i = 0; i < PULSE_COUNT; i++) {
      const isGold = i % 3 === 0;
      const m = new THREE.Mesh(beadGeo, isGold ? goldBeadMat : emeraldBeadMat);
      syncGroup.add(m);
      pulseBeads.push({ mesh: m, offset: i / PULSE_COUNT, isGold });
    }

    const burstOrbGeo = new THREE.SphereGeometry(0.11, 16, 16);
    const burstOrbMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
    });
    const burstOrb = new THREE.Mesh(burstOrbGeo, burstOrbMat);
    burstOrb.visible = false;
    syncGroup.add(burstOrb);

    const burstHaloGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const burstHaloMat = new THREE.MeshBasicMaterial({
      color: 0xced46a,
      transparent: true,
      opacity: 0,
    });
    const burstHalo = new THREE.Mesh(burstHaloGeo, burstHaloMat);
    burstHalo.visible = false;
    syncGroup.add(burstHalo);

    const impactRingGeo = new THREE.RingGeometry(0.48, 0.56, 36);
    const impactRingMat = new THREE.MeshBasicMaterial({
      color: 0xced46a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const impactRing = new THREE.Mesh(impactRingGeo, impactRingMat);
    impactRing.position.z = 0.095;
    impactRing.visible = false;
    phoneRoot.add(impactRing);

    // =========================================================================
    // INTERACTIVE ORBIT STATE + SILKY SCROLL & TEXTURE ORCHESTRATION LOOP
    // =========================================================================
    let targetOrbitY = 0;
    let targetOrbitX = 0;
    let currentOrbitY = 0;
    let currentOrbitX = 0;
    let smoothT12 = 0;
    let smoothT23 = 0;
    let isDragging = false;
    let userOrbited = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragBaseY = 0;
    let dragBaseX = 0;
    let burstBoost = 0;
    let packetActive = false;
    let packetProgress = 0;
    let impactActive = false;
    let impactProgress = 0;
    let phoneBounce = 0;
    let lastReportedAway = false;

    const reportAway = () => {
      const wrapped = Math.atan2(Math.sin(targetOrbitY), Math.cos(targetOrbitY));
      const away = Math.abs(wrapped) > 0.24 || Math.abs(targetOrbitX) > 0.18;
      if (away !== lastReportedAway) {
        lastReportedAway = away;
        setIsRotatedAway(away);
      }
    };

    const launchBurst = () => {
      burstBoost = 1.65;
      packetActive = true;
      packetProgress = 0;
      burstOrb.visible = true;
      burstHalo.visible = true;
      impactActive = false;
      impactRing.visible = false;
    };

    screenChangeRef.current = (url: string, withBurst: boolean) => {
      activeWebpPosTex = loadScreenTexture(url);
      if (withBurst) launchBurst();
    };
    burstRef.current = () => launchBurst();
    resetViewRef.current = () => {
      const turns = Math.round(targetOrbitY / (Math.PI * 2));
      targetOrbitY = turns * Math.PI * 2;
      targetOrbitX = 0;
      userOrbited = false;
      reportAway();
    };

    let dragAxis: 'undecided' | 'horizontal' | 'vertical' = 'undecided';

    pointerApiRef.current = {
      down: (cx: number, cy: number, isTouch: boolean, captureFn: () => void) => {
        isDragging = true;
        dragAxis = isTouch ? 'undecided' : 'horizontal';
        dragStartX = cx;
        dragStartY = cy;
        dragBaseY = targetOrbitY;
        dragBaseX = targetOrbitX;
        if (!isTouch) {
          captureFn();
        }
      },
      move: (cx: number, cy: number, rect: DOMRect, isTouch: boolean, captureFn: () => void) => {
        const nx = ((cx - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = ((cy - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        if (isDragging) {
          if (dragAxis === 'vertical') return;
          const absDx = Math.abs(cx - dragStartX);
          const absDy = Math.abs(cy - dragStartY);
          if (isTouch && dragAxis === 'undecided') {
            if (absDx + absDy < 8) return;
            if (absDy >= absDx * 0.85) {
              dragAxis = 'vertical';
              isDragging = false;
              return;
            }
            dragAxis = 'horizontal';
            dragStartX = cx;
            dragStartY = cy;
            captureFn();
          }
          if (absDx + absDy > 5) {
            userOrbited = true;
          }
          const dx = (cx - dragStartX) / Math.max(1, rect.width);
          const dy = (cy - dragStartY) / Math.max(1, rect.height);
          targetOrbitY = dragBaseY + dx * Math.PI * 1.75;
          if (!isTouch) {
            targetOrbitX = THREE.MathUtils.clamp(dragBaseX + dy * 0.85, -0.38, 0.42);
          }
          reportAway();
        } else if (!isTouch && !userOrbited) {
          targetOrbitY = THREE.MathUtils.clamp(nx * 0.14, -0.18, 0.18);
          targetOrbitX = THREE.MathUtils.clamp(ny * 0.08, -0.1, 0.1);
        }
      },
      up: () => {
        isDragging = false;
        dragAxis = 'undecided';
      },
      leave: () => {
        if (!isDragging && !userOrbited) {
          targetOrbitY = 0;
          targetOrbitX = 0;
        }
      },
    };

    const onResize = () => {
      const nextVw = Math.max(320, wrap.clientWidth || window.innerWidth);
      const nextVh = Math.max(320, wrap.clientHeight || window.innerHeight);
      if (nextVw === vw && Math.abs(nextVh - vh) < 16) return;
      vw = nextVw;
      vh = nextVh;
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(resolveDpr(vw));
      renderer.setSize(vw, vh, false);
    };
    window.addEventListener('resize', onResize, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onResize, { passive: true });
    }
    window.addEventListener('pointerup', pointerApiRef.current.up);

    const pStart = new THREE.Vector3();
    const pCtrl1 = new THREE.Vector3();
    const pCtrl2 = new THREE.Vector3();
    const pEnd = new THREE.Vector3();
    const arcPoint = new THREE.Vector3();

    const evalCubicArc = (
      a: THREE.Vector3,
      c1: THREE.Vector3,
      c2: THREE.Vector3,
      b: THREE.Vector3,
      t: number,
      out: THREE.Vector3
    ) => {
      const omt = 1 - t;
      const omt2 = omt * omt;
      const t2 = t * t;
      out.set(
        omt2 * omt * a.x + 3 * omt2 * t * c1.x + 3 * omt * t2 * c2.x + t2 * t * b.x,
        omt2 * omt * a.y + 3 * omt2 * t * c1.y + 3 * omt * t2 * c2.y + t2 * t * b.y,
        omt2 * omt * a.z + 3 * omt2 * t * c1.z + 3 * omt * t2 * c2.z + t2 * t * b.z
      );
    };

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const viewH = 2 * Math.tan((fov * Math.PI) / 360) * camZ;
      const viewW = viewH * (vw / vh);

      const heroW = domRectToWorld(heroWellRef.current, vw, vh, viewW, viewH);
      const syncStageW = domRectToWorld(syncStageRef.current, vw, vh, viewW, viewH);
      const syncPosW = domRectToWorld(syncPosRef.current, vw, vh, viewW, viewH);
      const syncPhoneW = domRectToWorld(syncPhoneRef.current, vw, vh, viewW, viewH);
      const sectorW = domRectToWorld(sectorWellRef.current, vw, vh, viewW, viewH);

      if (sectorW && sectorW.rect.bottom < -60) {
        if (wrap.style.opacity !== '0') wrap.style.opacity = '0';
        return;
      }

      const scrollY = window.scrollY || window.pageYOffset || 0;
      let targetT12 = 0;
      let targetT23 = 0;

      if (syncStageW) {
        const heroCenterDocY = heroW
          ? scrollY + heroW.rect.top + heroW.rect.height * 0.5
          : vh * 0.45;
        const syncCenterDocY = scrollY + syncStageW.rect.top + syncStageW.rect.height * 0.5;
        const start12 = Math.max(30, heroCenterDocY - vh * 0.52);
        const end12 = Math.max(
          start12 + 220,
          syncCenterDocY - vh * (vw >= 1024 ? 0.52 : 0.44)
        );
        targetT12 = clamp01((scrollY - start12) / Math.max(180, end12 - start12));

        if (sectorW) {
          const sectorCenterDocY = scrollY + sectorW.rect.top + sectorW.rect.height * 0.5;
          const start23 = end12 + Math.max(160, vw >= 1024 ? vh * 0.24 : 210);
          const end23 = Math.max(
            start23 + 220,
            sectorCenterDocY - vh * (vw >= 1024 ? 0.52 : 0.46)
          );
          targetT23 = clamp01((scrollY - start23) / Math.max(180, end23 - start23));
        }
      }

      const scrollDamp = Math.min(1, dt * 11.5);
      smoothT12 += (targetT12 - smoothT12) * scrollDamp;
      smoothT23 += (targetT23 - smoothT23) * scrollDamp;
      if (Math.abs(targetT12 - smoothT12) < 0.0004) smoothT12 = targetT12;
      if (Math.abs(targetT23 - smoothT23) < 0.0004) smoothT23 = targetT23;

      // Dynamically switch Monitor & Phone textures between Hero -> Live Interactive Sync Lab -> Sector View
      const inSyncLabPhase = smoothT12 >= 0.35 && smoothT23 < 0.35;
      const desiredPosTex = inSyncLabPhase ? posSyncTex : activeWebpPosTex;
      if (posScreenMat.map !== desiredPosTex) {
        posScreenMat.map = desiredPosTex;
        posScreenMat.needsUpdate = true;
      }
      const desiredPhoneTex = inSyncLabPhase ? phoneSyncTex : mobileHeroTex;
      if (phoneScreenMat.map !== desiredPhoneTex) {
        phoneScreenMat.map = desiredPhoneTex;
        phoneScreenMat.needsUpdate = true;
      }

      burstBoost = Math.max(0, burstBoost - dt * 1.15);
      phoneBounce *= Math.pow(0.015, dt);
      currentOrbitY += (targetOrbitY - currentOrbitY) * Math.min(1, dt * 6.5);
      currentOrbitX += (targetOrbitX - currentOrbitX) * Math.min(1, dt * 6.5);

      let heroPairScale = 0.72;
      let heroCenterX = -viewW * 0.18;
      let heroCenterY = 0;
      if (heroW) {
        heroPairScale = Math.min((heroW.w * 0.86) / 4.82, (heroW.h * 0.86) / 3.1);
        heroCenterX = heroW.x;
        heroCenterY = heroW.y;
      }

      const orbitAngleY = currentOrbitY + (!userOrbited ? Math.sin(elapsed * 0.45) * 0.022 : 0);
      const orbitCos = Math.cos(orbitAngleY);
      const orbitSin = Math.sin(orbitAngleY);

      const hPosLocalX = 0.64 * heroPairScale;
      const hPosLocalZ = -0.06 * heroPairScale;
      const heroPosX = heroCenterX + (hPosLocalX * orbitCos + hPosLocalZ * orbitSin);
      const heroPosY = heroCenterY - 0.04 * heroPairScale;
      const heroPosZ = -hPosLocalX * orbitSin + hPosLocalZ * orbitCos;

      const hPhoneLocalX = -1.78 * heroPairScale;
      const hPhoneLocalZ = 0.48 * heroPairScale;
      const heroPhoneX = heroCenterX + (hPhoneLocalX * orbitCos + hPhoneLocalZ * orbitSin);
      const heroPhoneY =
        heroCenterY - 0.02 * heroPairScale + Math.sin(elapsed * 1.35) * 0.04 * heroPairScale + phoneBounce;
      const heroPhoneZ = -hPhoneLocalX * orbitSin + hPhoneLocalZ * orbitCos;

      // Section 2 Giant Sync Lab Theater Wells
      const sPosX = syncPosW ? syncPosW.x : viewW * 0.18;
      const sPosY = syncPosW ? syncPosW.y : 0;
      const sPosScale = syncPosW
        ? Math.min((syncPosW.w * (vw >= 1024 ? 0.9 : 0.94)) / 3.68, (syncPosW.h * 0.9) / 2.95)
        : 0.88;

      const sPhoneX = syncPhoneW ? syncPhoneW.x : -viewW * 0.18;
      const sPhoneY = syncPhoneW ? syncPhoneW.y : 0;
      const sPhoneScale = syncPhoneW
        ? Math.min((syncPhoneW.w * (vw >= 1024 ? 0.72 : 0.86)) / 1.16, (syncPhoneW.h * 0.9) / 2.34)
        : 0.92;

      const secPosScale = sectorW
        ? Math.min(
            (sectorW.w * (vw >= 1024 ? 0.84 : 0.86)) / 3.62,
            (sectorW.h * (vw >= 1024 ? 0.84 : 0.78)) / 2.98
          )
        : heroPairScale * 1.1;
      const secPosX = sectorW ? sectorW.x : -viewW * 0.15;
      const secPosY = sectorW ? sectorW.y - 0.14 * secPosScale : 0;

      const e12 = sineInOut(smoothT12);
      const e23 = sineInOut(smoothT23);
      const arc12 = Math.sin(e12 * Math.PI);
      const arc23 = Math.sin(e23 * Math.PI);

      let posX: number;
      let posY: number;
      let posZ: number;
      let posScale: number;
      let posRotY: number;
      let posRotX: number;

      let showPhone = false;
      let phoneX = heroPhoneX;
      let phoneY = heroPhoneY;
      let phoneZ = heroPhoneZ;
      let phoneScale = heroPairScale;
      let phoneRotY = orbitAngleY + 0.24;
      let phoneRotX = currentOrbitX - 0.02;

      if (smoothT23 <= 0.001) {
        posX = lerp(heroPosX, sPosX, e12);
        posY = lerp(heroPosY, sPosY, e12);
        posZ = lerp(heroPosZ, 0.12, e12) + arc12 * 0.45;
        posScale = lerp(heroPairScale, sPosScale, e12);
        posRotY = lerp(orbitAngleY - 0.14, -0.06, e12) + arc12 * 0.15;
        posRotX = lerp(currentOrbitX, 0.015, e12);

        showPhone = true;
        phoneX = lerp(heroPhoneX, sPhoneX, e12);
        phoneY = lerp(heroPhoneY, sPhoneY, e12) + e12 * Math.sin(elapsed * 1.45) * 0.02 * sPhoneScale;
        phoneZ = lerp(heroPhoneZ, 0.18, e12) + arc12 * 0.55;
        phoneScale = lerp(heroPairScale, sPhoneScale, e12);
        phoneRotY = lerp(orbitAngleY + 0.24, 0.09 + Math.sin(elapsed * 0.85) * 0.035, e12) - arc12 * 0.16;
        phoneRotX = lerp(currentOrbitX - 0.02, -0.01, e12);
      } else {
        const phoneFadeScale = 1 - smoothstep(0.0, 0.34, smoothT23);
        showPhone = phoneFadeScale > 0.06;
        phoneX = sPhoneX;
        phoneY = sPhoneY;
        phoneZ = 0.18;
        phoneScale = sPhoneScale * phoneFadeScale;
        phoneRotY = 0.09;
        phoneRotX = -0.01;

        posX = lerp(sPosX, secPosX, e23);
        posY = lerp(sPosY, secPosY, e23);
        posZ = lerp(0.12, 0.1, e23) + arc23 * 0.48;
        posScale = lerp(sPosScale, secPosScale, e23);

        const sectorDragY = currentOrbitY * e23;
        const sectorDragX = currentOrbitX * e23;
        posRotY = lerp(-0.06, -0.05, e23) - arc23 * 0.2 + sectorDragY;
        posRotX = lerp(0.015, 0, e23) + sectorDragX;
      }

      wrap.style.opacity = '1';

      posRoot.position.set(posX, posY, posZ);
      posRoot.scale.setScalar(Math.max(0.05, posScale));
      posRoot.rotation.set(posRotX, posRotY, 0);

      phoneRoot.visible = showPhone;
      if (showPhone) {
        phoneRoot.position.set(phoneX, phoneY, phoneZ);
        phoneRoot.scale.setScalar(Math.max(0.05, phoneScale));
        phoneRoot.rotation.set(phoneRotX, phoneRotY, (1 - e12) * -0.02);
      }

      const conduitAlpha =
        showPhone && smoothT23 < 0.08 ? 1 - smoothstep(0.0, 0.08, smoothT23) : 0;
      const effBeadScale = lerp(heroPairScale, Math.min(sPosScale, sPhoneScale) * 0.9, e12);
      syncGroup.visible = conduitAlpha > 0.02 || packetActive;
      if (syncGroup.visible) {
        pStart.set(posX - 0.65 * posScale, posY + 0.1 * posScale, posZ + 0.2);
        pEnd.set(phoneX + 0.35 * phoneScale, phoneY + 0.1 * phoneScale, phoneZ + 0.2);
        const arcLift = (0.58 - e12 * 0.16) * effBeadScale;
        pCtrl1.set(lerp(pStart.x, pEnd.x, 0.35), Math.max(pStart.y, pEnd.y) + arcLift, posZ + 0.65);
        pCtrl2.set(lerp(pStart.x, pEnd.x, 0.68), Math.max(pStart.y, pEnd.y) + arcLift * 0.82, phoneZ + 0.65);

        const effAlpha = packetActive ? Math.max(conduitAlpha, 0.75) : conduitAlpha;
        emeraldBeadMat.opacity = effAlpha;
        goldBeadMat.opacity = effAlpha;
        const speedMult = 1 + burstBoost * 2.2;

        for (let i = 0; i < pulseBeads.length; i++) {
          const b = pulseBeads[i];
          b.offset = (((b.offset + dt * 0.28 * speedMult) % 1) + 1) % 1;
          evalCubicArc(pStart, pCtrl1, pCtrl2, pEnd, b.offset, arcPoint);
          b.mesh.position.copy(arcPoint);
          const s = (b.isGold ? 1.15 + burstBoost * 0.35 : 0.8 + burstBoost * 0.22) * effBeadScale;
          b.mesh.scale.setScalar(Math.max(0.01, s));
        }

        if (packetActive) {
          packetProgress = Math.min(1, packetProgress + dt * 1.45);
          evalCubicArc(pStart, pCtrl1, pCtrl2, pEnd, packetProgress, arcPoint);
          burstOrb.position.copy(arcPoint);
          burstHalo.position.copy(arcPoint);
          const pulseScale = (1 + Math.sin(packetProgress * Math.PI) * 0.55) * Math.max(0.5, effBeadScale);
          burstOrb.scale.setScalar(pulseScale);
          burstHalo.scale.setScalar(pulseScale * (1.2 + Math.sin(elapsed * 18) * 0.15));
          burstOrbMat.opacity = packetProgress > 0.85 ? (1 - packetProgress) / 0.15 : 1;
          burstHaloMat.opacity = burstOrbMat.opacity * 0.42;

          if (packetProgress >= 0.92 && !impactActive) {
            impactActive = true;
            impactProgress = 0;
            impactRing.visible = true;
            phoneBounce = 0.08 * effBeadScale;
          }
          if (packetProgress >= 1) {
            packetActive = false;
            burstOrb.visible = false;
            burstHalo.visible = false;
          }
        }
      }

      if (impactActive) {
        impactProgress = Math.min(1, impactProgress + dt * 1.75);
        const easeOut = 1 - Math.pow(1 - impactProgress, 3);
        impactRing.scale.setScalar(0.3 + easeOut * 1.55);
        impactRingMat.opacity = Math.max(0, 0.95 * (1 - impactProgress));
        if (impactProgress >= 1) {
          impactActive = false;
          impactRing.visible = false;
        }
      }

      ledMat.color.setHex(impactActive || packetActive ? 0xced46a : 0x5fbfa2);
      renderer.render(scene, camera);
      if (!firstFrameDrawn) {
        firstFrameDrawn = true;
        maybeNotifySceneReady();
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(readyFallbackTimer);
      window.removeEventListener('resize', onResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', onResize);
      }
      window.removeEventListener('pointerup', pointerApiRef.current.up);

      chassisGeo.dispose();
      chassisMat.dispose();
      bezelGeo.dispose();
      bezelMat.dispose();
      posScreenGeo.dispose();
      posScreenMat.dispose();
      posSyncTex.dispose();
      phoneSyncTex.dispose();
      sheenMat.dispose();
      glassSheenTex.dispose();
      posShadowGeo.dispose();
      phoneShadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      rearPanelGeo.dispose();
      rearPanelMat.dispose();
      vesaHubGeo.dispose();
      ventGeo.dispose();
      ventMat.dispose();
      neckGeo.dispose();
      baseGeo.dispose();
      standMat.dispose();
      ledGeo.dispose();
      ledMat.dispose();
      rearLedGeo.dispose();
      rearLedMat.dispose();
      phoneBodyGeo.dispose();
      phoneBodyMat.dispose();
      phoneBezelGeo.dispose();
      phoneScreenGeo.dispose();
      phoneScreenMat.dispose();
      islandGeo.dispose();
      phoneBackGeo.dispose();
      phoneBackMat.dispose();
      camBumpGeo.dispose();
      camBumpMat.dispose();
      lensRingGeo.dispose();
      lensRingMat.dispose();
      beadGeo.dispose();
      emeraldBeadMat.dispose();
      goldBeadMat.dispose();
      burstOrbGeo.dispose();
      burstOrbMat.dispose();
      burstHaloGeo.dispose();
      burstHaloMat.dispose();
      impactRingGeo.dispose();
      impactRingMat.dispose();
      loadedTextures.forEach(t => t.dispose());
      renderer.dispose();
    };
  }, [webglActive, fireSceneReadyOnce]);

  const value: Rafiq3DContextValue = useMemo(
    () => ({
      webglActive,
      heroWellRef,
      syncStageRef,
      syncPosRef,
      syncPhoneRef,
      sectorWellRef,
      activeScreenId,
      setActiveScreenId,
      syncPulseCount,
      syncNotice,
      isRotatedAway,
      triggerSyncPulse,
      resetView,
      bindDragSurface,
      syncLabState,
      selectSyncItem,
      sellSyncOne,
      bumpSyncPrice,
      resetSyncLab,
    }),
    [
      webglActive,
      activeScreenId,
      setActiveScreenId,
      syncPulseCount,
      syncNotice,
      isRotatedAway,
      triggerSyncPulse,
      resetView,
      bindDragSurface,
      syncLabState,
      selectSyncItem,
      sellSyncOne,
      bumpSyncPrice,
      resetSyncLab,
    ]
  );

  return (
    <Rafiq3DContext.Provider value={value}>
      {webglActive && (
        <div
          ref={canvasWrapRef}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-30"
        />
      )}
      {children}
    </Rafiq3DContext.Provider>
  );
};
