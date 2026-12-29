'use client';

import type { ArReconstructionDto, Locale } from '@safarnama/shared-types';
import {
  AlertTriangle,
  Box,
  Camera,
  CameraOff,
  CheckCircle2,
  Compass,
  Download,
  Layers,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Button } from '@/components/ui/Button';
import { WEB_COPY } from '@/lib/i18n';
import {
  buildHeritageMonument,
  createContactShadowPlane,
  exportMonumentAsGlb,
  probeWebGlEnvironment,
  setupMonumentEnvironment,
  type MonumentAssembly,
} from './monuments-3d';

interface ArHeritageWorkspaceProps {
  locale: Locale;
  models: ArReconstructionDto[];
  initialModelDestSlug?: string;
}

type ArStudyMode = 'tabletop' | 'camera_overlay';

export function ArHeritageWorkspace({
  locale,
  models,
  initialModelDestSlug,
}: ArHeritageWorkspaceProps) {
  const copy = WEB_COPY[locale].arPage;
  const initialIdx = Math.max(
    0,
    models.findIndex((m) => m.destinationSlug === initialModelDestSlug),
  );

  const [activeIdx, setActiveIdx] = useState(initialIdx);
  const activeModel = models[activeIdx] ?? models[0]!;

  const [mode, setMode] = useState<ArStudyMode>('tabletop');
  const [showInterpretive, setShowInterpretive] = useState(true);
  const [explodedRatio, setExplodedRatio] = useState(0);
  const [modelScale, setModelScale] = useState(1.0);
  const [exportingGlb, setExportingGlb] = useState(false);

  const [webglSupported, setWebglSupported] = useState(true);
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);
  const [xrArSupported, setXrArSupported] = useState(false);
  const [cameraSupported, setCameraSupported] = useState(false);
  const [platformHint, setPlatformHint] = useState<'desktop' | 'android' | 'ios'>('desktop');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [xrArError, setXrArError] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const assemblyRef = useRef<MonumentAssembly | null>(null);
  const showInterpretiveRef = useRef(showInterpretive);
  const explodedRatioRef = useRef(explodedRatio);
  const modelScaleRef = useRef(modelScale);
  const requestDrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    showInterpretiveRef.current = showInterpretive;
    requestDrawRef.current();
  }, [showInterpretive]);

  useEffect(() => {
    explodedRatioRef.current = explodedRatio;
    requestDrawRef.current();
  }, [explodedRatio]);

  useEffect(() => {
    modelScaleRef.current = modelScale;
    requestDrawRef.current();
  }, [modelScale]);

  // Detect real browser / device AR & WebGL capabilities
  useEffect(() => {
    const probe = probeWebGlEnvironment();
    setWebglSupported(probe.supported);
    setIsSoftwareGl(probe.isSoftwareGl);

    if (typeof navigator !== 'undefined') {
      const ua = navigator.userAgent || '';
      if (/Android/i.test(ua)) setPlatformHint('android');
      else if (/iPhone|iPad|iPod/i.test(ua)) setPlatformHint('ios');

      setCameraSupported(Boolean(navigator.mediaDevices?.getUserMedia));

      if ('xr' in navigator && navigator.xr) {
        navigator.xr
          .isSessionSupported('immersive-ar')
          .then((ok) => setXrArSupported(Boolean(ok)))
          .catch(() => setXrArSupported(false));
      }
    }
  }, []);

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setMode('tabletop');
  };

  async function startCameraOverlay() {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        locale === 'hi'
          ? 'इस ब्राउज़र में लाइव कैमरा ओवरले API उपलब्ध नहीं है। 3D टेबलटॉप अध्ययन जारी रखें।'
          : 'Camera getUserMedia API is unavailable in this browser. Continuing in 3D Tabletop Study mode.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      setCameraActive(true);
      setMode('camera_overlay');
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? err.message
          : locale === 'hi'
            ? 'कैमरा अनुमति अस्वीकृत या अनुपलब्ध।'
            : 'Camera permission denied or device camera unavailable.',
      );
      setCameraActive(false);
      setMode('tabletop');
    }
  }

  useEffect(() => {
    if (cameraActive && videoRef.current && mediaStreamRef.current) {
      videoRef.current.srcObject = mediaStreamRef.current;
      void videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        for (const track of mediaStreamRef.current.getTracks()) {
          track.stop();
        }
      }
    };
  }, []);

  // Main Three.js Tabletop / Transparent AR Overlay lifecycle
  useEffect(() => {
    const container = stageRef.current;
    if (!container || !webglSupported) return;

    let disposed = false;
    let rafId = 0;
    let needsRender = true;
    const isCameraMode = mode === 'camera_overlay';

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(360, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: isCameraMode,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.xr.enabled = xrArSupported;
    if (isCameraMode) {
      renderer.setClearColor(0x000000, 0);
    }
    if (!isSoftwareGl) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(4.1, 2.5, 4.9);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 1.3, 0);
    controls.minDistance = 2.2;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();
    controlsRef.current = controls;

    const cleanEnv = setupMonumentEnvironment(scene, renderer, {
      transparentBg: isCameraMode,
      isSoftwareGl,
    });

    const shadowMesh = createContactShadowPlane();
    scene.add(shadowMesh);

    const assembly = buildHeritageMonument(activeModel.archetype3d, renderer, {
      highlightInterpretive: true,
    });
    assemblyRef.current = assembly;
    scene.add(assembly.rootGroup);

    const requestDraw = () => {
      needsRender = true;
    };
    requestDrawRef.current = requestDraw;

    const handleChange = () => {
      needsRender = true;
    };
    controls.addEventListener('change', handleChange);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(320, entry.contentRect.width);
      const h = Math.max(360, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      needsRender = true;
    });
    resizeObserver.observe(container);

    let lastTime = performance.now();
    const renderLoop = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(renderLoop);
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      // Damped exploded layer elevation & scale transitions
      const targetY = explodedRatioRef.current * 1.45;
      const prevY = assembly.interpretiveGroup.position.y;
      const nextY = THREE.MathUtils.damp(prevY, targetY, 7, dt);
      assembly.interpretiveGroup.position.y = nextY;
      assembly.interpretiveGroup.visible = showInterpretiveRef.current;

      const targetS = modelScaleRef.current;
      const prevS = assembly.rootGroup.scale.x;
      const nextS = THREE.MathUtils.damp(prevS, targetS, 8, dt);
      assembly.rootGroup.scale.setScalar(nextS);

      if (Math.abs(nextY - targetY) > 0.002 || Math.abs(nextS - targetS) > 0.002) {
        needsRender = true;
      }

      if (controls.update()) {
        needsRender = true;
      }

      if (needsRender || !isSoftwareGl) {
        renderer.render(scene, camera);
        needsRender = false;
      }
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', handleChange);
      controls.dispose();
      assembly.dispose();
      cleanEnv();
      shadowMesh.geometry.dispose();
      (shadowMesh.material as THREE.MeshBasicMaterial).map?.dispose();
      (shadowMesh.material as THREE.Material).dispose();
      renderer.dispose();
    };
  }, [activeModel, mode, webglSupported, isSoftwareGl, xrArSupported]);

  function handleResetCamera() {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(4.1, 2.5, 4.9);
      controlsRef.current.target.set(0, 1.3, 0);
      controlsRef.current.update();
    }
    setExplodedRatio(0);
    setModelScale(1.0);
    requestDrawRef.current();
  }

  async function handleExportGlb() {
    if (!assemblyRef.current || exportingGlb) return;
    setExportingGlb(true);
    try {
      await exportMonumentAsGlb(assemblyRef.current.rootGroup, `${activeModel.slug}.glb`);
    } finally {
      setExportingGlb(false);
    }
  }

  async function handleLaunchWebXrAr() {
    setXrArError(null);
    if (!xrArSupported || !navigator.xr || !rendererRef.current) {
      setXrArError(
        locale === 'hi'
          ? 'इस डिवाइस में WebXR immersive-ar हार्डवेयर समर्थित नहीं है।'
          : 'WebXR immersive-ar is not supported on this browser/device.',
      );
      return;
    }
    try {
      const session = await navigator.xr.requestSession('immersive-ar', {
        optionalFeatures: ['hit-test', 'local-floor'],
      });
      await rendererRef.current.xr.setSession(session);
    } catch (err) {
      setXrArError(err instanceof Error ? err.message : 'Unable to start WebXR AR session.');
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="space-y-4 border-b border-[#E4DDD0] pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#9A3412]">
          {copy.kicker}
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl space-y-2">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#1C1917]">
              {copy.title}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#57534E]">
              {copy.subtitle}
            </p>
          </div>
          <Link
            href={`/${locale}/virtual?scene=${encodeURIComponent(activeModel.destinationSlug)}`}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border border-[#D6CEBE] bg-[#F3EFE7] px-4 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-[#E4DDD0] transition-colors whitespace-nowrap shrink-0"
          >
            <Compass className="h-4 w-4" />
            {copy.virtualExplorerLink}
          </Link>
        </div>
      </header>

      {/* Monument Study Tabs */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={copy.monumentsHeading}>
        {models.map((m, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveIdx(idx);
                setExplodedRatio(0);
              }}
              className={`rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                  : 'border-[#D6CEBE] bg-[#F3EFE7] text-[#1C1917] hover:bg-[#E4DDD0]'
              }`}
            >
              {locale === 'hi' ? m.titleHi : m.titleEn}
            </button>
          );
        })}
      </div>

      {/* Main Split Stage + Layer Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Interactive Stage */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative overflow-hidden rounded-lg border border-[#D6CEBE] bg-[#efe7d8]">
            {/* Minimal Top Title Strip */}
            <div className="flex items-center justify-between gap-4 border-b border-[#D6CEBE] bg-[#F3EFE7] px-4 py-2.5 text-xs">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A3412] block">
                  {locale === 'hi' ? activeModel.eraLabelHi : activeModel.eraLabelEn}
                </span>
                <span className="font-semibold text-[#1C1917]">
                  {locale === 'hi' ? activeModel.titleHi : activeModel.titleEn}
                </span>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[#57534E]">
                {activeModel.dimensionsMeters.width}m × {activeModel.dimensionsMeters.depth}m ×{' '}
                {activeModel.dimensionsMeters.height}m
              </span>
            </div>

            {!webglSupported ? (
              <div className="p-8 text-center space-y-3 bg-[#F3EFE7]">
                <AlertTriangle className="mx-auto h-7 w-7 text-[#9A3412]" />
                <p className="font-display text-2xl font-semibold text-[#1C1917]">
                  WebGL 3D Tabletop Unavailable
                </p>
                <p className="text-xs text-[#57534E]">
                  Hardware WebGL is unavailable on this browser; review the verified masonry vs.
                  hypothetical reconstruction notes alongside.
                </p>
              </div>
            ) : (
              <div className="relative h-[440px] sm:h-[520px] w-full">
                {mode === 'camera_overlay' && cameraActive ? (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : null}

                <div
                  ref={stageRef}
                  aria-label="Heritage AR interactive 3D reconstruction viewport"
                  className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing"
                />

                {/* Bottom Compact Mode & Reset Strip */}
                <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-xs text-[#1C1917] shadow-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={stopCameraStream}
                      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-semibold cursor-pointer ${
                        mode === 'tabletop'
                          ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                          : 'border-[#D6CEBE] bg-[#F3EFE7] text-[#1C1917]'
                      }`}
                    >
                      <Box className="h-3.5 w-3.5" />
                      {copy.tabletopModeBtn}
                    </button>

                    {!cameraActive ? (
                      <button
                        type="button"
                        onClick={() => void startCameraOverlay()}
                        disabled={!cameraSupported}
                        className="inline-flex items-center gap-1.5 rounded border border-[#D6CEBE] bg-[#F3EFE7] px-2.5 py-1 font-semibold text-[#1C1917] hover:bg-[#E4DDD0] disabled:opacity-50 cursor-pointer"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        {copy.cameraModeBtn}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopCameraStream}
                        className="inline-flex items-center gap-1.5 rounded border border-[#9A3412] bg-[#9A3412] px-2.5 py-1 font-semibold text-[#FBF9F5] cursor-pointer"
                      >
                        <CameraOff className="h-3.5 w-3.5" />
                        {copy.stopCameraBtn}
                      </button>
                    )}

                    {xrArSupported ? (
                      <button
                        type="button"
                        onClick={() => void handleLaunchWebXrAr()}
                        className="inline-flex items-center gap-1.5 rounded border border-[#1E3A8A] bg-[#1E3A8A] px-2.5 py-1 font-semibold text-[#FBF9F5] cursor-pointer"
                      >
                        {copy.webxrArBtn}
                      </button>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleExportGlb()}
                      disabled={exportingGlb}
                      className="inline-flex items-center gap-1 rounded border border-[#D6CEBE] bg-[#F3EFE7] px-2.5 py-1 font-medium hover:bg-[#E4DDD0] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {copy.exportGlbBtn}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetCamera}
                      className="inline-flex items-center gap-1 rounded border border-[#D6CEBE] bg-[#F3EFE7] px-2.5 py-1 font-medium hover:bg-[#E4DDD0] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {cameraError ? (
            <div className="rounded-md border border-[#9A3412]/40 bg-[#9A3412]/10 p-3 text-xs text-[#9A3412]">
              {cameraError}
            </div>
          ) : null}

          {xrArError ? (
            <div className="rounded-md border border-[#9A3412]/40 bg-[#9A3412]/10 p-3 text-xs text-[#9A3412]">
              {xrArError}
            </div>
          ) : null}

          {/* Historical Accuracy Callout */}
          <div className="rounded-lg border border-[#D6CEBE] bg-[#F3EFE7] p-5 space-y-2 text-xs leading-relaxed text-[#57534E]">
            <div className="flex items-center gap-2 font-semibold text-[#9A3412]">
              <ShieldCheck className="h-4 w-4" />
              <span>{copy.provenanceHeading}</span>
            </div>
            <p className="text-[#1C1917]">
              {locale === 'hi'
                ? activeModel.historicalAccuracyNoticeHi
                : activeModel.historicalAccuracyNoticeEn}
            </p>
            <p>
              <strong>{locale === 'hi' ? 'सतह एवं प्रकाश सलाह:' : 'Surface & Lighting:'}</strong>{' '}
              {locale === 'hi'
                ? `${activeModel.recommendedSurfaceHi} ${activeModel.lightingGuidanceHi}`
                : `${activeModel.recommendedSurfaceEn} ${activeModel.lightingGuidanceEn}`}
            </p>
          </div>
        </div>

        {/* Right Layer Controls & Hardware Capability Diagnostic */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Layer Separation Controls */}
          <section className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-5 space-y-4">
            <div className="flex items-center gap-2 font-display text-xl font-semibold text-[#1C1917]">
              <Layers className="h-4 w-4 text-[#9A3412]" />
              <h2>{copy.layersHeading}</h2>
            </div>

            <div className="space-y-3">
              <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={showInterpretive}
                  onChange={(e) => setShowInterpretive(e.target.checked)}
                  className="mt-0.5 accent-[#9A3412]"
                />
                <span>
                  <strong className="block text-[#1C1917]">{copy.showInterpretiveLabel}</strong>
                  <span className="text-[#57534E]">
                    {locale === 'hi'
                      ? 'अनचेक करने पर केवल जीवित सत्यापित पत्थर संरचना दिखेगी।'
                      : 'Uncheck to isolate only verified surviving masonry.'}
                  </span>
                </span>
              </label>

              <label className="block space-y-1.5 text-xs">
                <div className="flex justify-between font-mono text-[11px] text-[#57534E]">
                  <span>{copy.explodedLabel}</span>
                  <span className="tabular-nums">{Math.round(explodedRatio * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(explodedRatio * 100)}
                  onChange={(e) => setExplodedRatio(Number(e.target.value) / 100)}
                  disabled={!showInterpretive}
                  className="w-full accent-[#9A3412]"
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <div className="flex justify-between font-mono text-[11px] text-[#57534E]">
                  <span>{locale === 'hi' ? 'टेबलटॉप आकार' : 'Tabletop Scale'}</span>
                  <span className="tabular-nums">{modelScale.toFixed(1)}×</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={160}
                  value={Math.round(modelScale * 100)}
                  onChange={(e) => setModelScale(Number(e.target.value) / 100)}
                  className="w-full accent-[#1E3A8A]"
                />
              </label>
            </div>

            <div className="pt-3 border-t border-[#E4DDD0] space-y-3">
              {activeModel.layers.map((layer) => {
                const isExtant = layer.layerKind === 'verified_extant';
                return (
                  <div
                    key={layer.id}
                    className={`rounded-md border p-3 text-xs space-y-1 ${
                      isExtant
                        ? 'border-[#15803D]/35 bg-[#15803D]/5'
                        : 'border-[#9A3412]/35 bg-[#9A3412]/5'
                    }`}
                  >
                    <p
                      className={`font-mono text-[10px] uppercase tracking-wider font-semibold ${
                        isExtant ? 'text-[#15803D]' : 'text-[#9A3412]'
                      }`}
                    >
                      {isExtant
                        ? copy.extantOnlyLabel
                        : locale === 'hi'
                          ? 'अनुमानित ऐतिहासिक परत'
                          : 'Hypothetical Interpretive Layer'}
                    </p>
                    <h3 className="font-semibold text-[#1C1917]">
                      {locale === 'hi' ? layer.titleHi : layer.titleEn}
                    </h3>
                    <p className="text-[#57534E] leading-relaxed">
                      {locale === 'hi' ? layer.descriptionHi : layer.descriptionEn}
                    </p>
                    <p className="font-mono text-[10px] text-[#57534E]">{layer.sourceCitation}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Device AR Capability Matrix */}
          <section className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-5 space-y-3 text-xs">
            <h2 className="font-display text-xl font-semibold text-[#1C1917]">
              {copy.capabilitiesTitle}
            </h2>
            <ul className="space-y-2 text-[#57534E]">
              <li className="flex items-center justify-between border-b border-[#E4DDD0] pb-1.5">
                <span>Interactive 3D Tabletop</span>
                <span className="inline-flex items-center gap-1 font-mono text-[#15803D] font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {webglSupported ? 'Ready' : 'Fallback'}
                </span>
              </li>
              <li className="flex items-center justify-between border-b border-[#E4DDD0] pb-1.5">
                <span>WebXR immersive-ar</span>
                <span className="font-mono text-[#1C1917]">
                  {xrArSupported ? 'Hardware Ready' : 'Not Detected'}
                </span>
              </li>
              <li className="flex items-center justify-between border-b border-[#E4DDD0] pb-1.5">
                <span>Camera Overlay (getUserMedia)</span>
                <span className="font-mono text-[#1C1917]">
                  {cameraSupported ? 'Browser API Ready' : 'Unavailable'}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span>Device Native AR Hint</span>
                <span className="font-mono text-[#1C1917]">
                  {platformHint === 'android'
                    ? 'Android (.glb Scene Viewer)'
                    : platformHint === 'ios'
                      ? 'iOS (Export .glb / Web)'
                      : 'Desktop Studio (.glb export)'}
                </span>
              </li>
            </ul>
            <p className="text-[11px] leading-relaxed text-[#57534E]">{copy.cameraConsentNote}</p>
            <div className="pt-1">
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => void handleExportGlb()}
                disabled={!webglSupported || exportingGlb}
              >
                <Download className="mr-2 h-3.5 w-3.5" />
                {copy.exportGlbBtn}
              </Button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
