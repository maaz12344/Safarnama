'use client';

import type { Locale, VirtualHotspotDto, VirtualSceneDto } from '@safarnama/shared-types';
import {
  AlertTriangle,
  Box,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Headphones,
  Info,
  RotateCcw,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Button } from '@/components/ui/Button';
import { WEB_COPY } from '@/lib/i18n';
import {
  buildHeritageMonument,
  createContactShadowPlane,
  probeWebGlEnvironment,
  setupMonumentEnvironment,
  type MonumentAssembly,
} from './monuments-3d';

interface VirtualExplorerWorkspaceProps {
  locale: Locale;
  scenes: VirtualSceneDto[];
  initialSceneDestSlug?: string;
}

type ViewerModality = 'photo_360' | 'video_360' | 'interactive_3d' | 'webxr_vr';

function yawPitchToVector3(yawDeg: number, pitchDeg: number, radius: number): THREE.Vector3 {
  const yaw = THREE.MathUtils.degToRad(yawDeg);
  const pitch = THREE.MathUtils.degToRad(pitchDeg);
  const cosP = Math.cos(pitch);
  return new THREE.Vector3(
    Math.sin(yaw) * cosP * radius,
    Math.sin(pitch) * radius,
    -Math.cos(yaw) * cosP * radius,
  );
}

export function VirtualExplorerWorkspace({
  locale,
  scenes,
  initialSceneDestSlug,
}: VirtualExplorerWorkspaceProps) {
  const copy = WEB_COPY[locale].virtualPage;
  const initialIndex = Math.max(
    0,
    scenes.findIndex((s) => s.destinationSlug === initialSceneDestSlug),
  );

  const [activeSceneIdx, setActiveSceneIdx] = useState(initialIndex);
  const activeScene = scenes[activeSceneIdx] ?? scenes[0]!;

  const [modality, setModality] = useState<ViewerModality>('photo_360');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    activeScene?.hotspots[0]?.id ?? null,
  );
  const [loadProgress, setLoadProgress] = useState<number>(100);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);
  const [xrVrSupported, setXrVrSupported] = useState(false);
  const [xrActive, setXrActive] = useState(false);
  const [xrMessage, setXrMessage] = useState<string | null>(null);
  const [narrationPlaying, setNarrationPlaying] = useState(false);
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const targetCameraPosRef = useRef<THREE.Vector3 | null>(null);
  const targetLookAtRef = useRef<THREE.Vector3 | null>(null);
  const hotspotMeshesRef = useRef<Array<{ id: string; mesh: THREE.Mesh }>>([]);
  const requestDrawRef = useRef<() => void>(() => {});
  const audioCtxRef = useRef<AudioContext | null>(null);

  const activeHotspot: VirtualHotspotDto | null = useMemo(
    () =>
      activeScene?.hotspots.find((h) => h.id === activeHotspotId) ??
      activeScene?.hotspots[0] ??
      null,
    [activeScene, activeHotspotId],
  );

  // Sync default hotspot & stop speech when switching scene
  useEffect(() => {
    setActiveHotspotId(activeScene?.hotspots[0]?.id ?? null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setNarrationPlaying(false);
    }
  }, [activeScene]);

  // Probe hardware WebGL & WebXR immersive-vr availability
  useEffect(() => {
    const probe = probeWebGlEnvironment();
    setWebglSupported(probe.supported);
    setIsSoftwareGl(probe.isSoftwareGl);

    if (typeof navigator !== 'undefined' && 'xr' in navigator && navigator.xr) {
      navigator.xr
        .isSessionSupported('immersive-vr')
        .then((supported) => setXrVrSupported(Boolean(supported)))
        .catch(() => setXrVrSupported(false));
    }
  }, []);

  const focusHotspot = useCallback(
    (hotspot: VirtualHotspotDto) => {
      setActiveHotspotId(hotspot.id);
      if (modality === 'photo_360') {
        const vec = yawPitchToVector3(hotspot.yawDeg, hotspot.pitchDeg, 2.5);
        targetCameraPosRef.current = vec.clone().multiplyScalar(-0.08);
        targetLookAtRef.current = vec.clone();
      } else if (modality === 'interactive_3d') {
        const [hx, hy, hz] = hotspot.position3d;
        targetLookAtRef.current = new THREE.Vector3(hx, hy, hz);
        targetCameraPosRef.current = new THREE.Vector3(hx + 2.8, hy + 1.4, hz + 3.2);
      }
      requestDrawRef.current();
    },
    [modality],
  );

  const resetCamera = useCallback(() => {
    if (modality === 'photo_360') {
      targetCameraPosRef.current = new THREE.Vector3(0, 0, 0.15);
      targetLookAtRef.current = new THREE.Vector3(0, 0, -2.5);
    } else {
      targetCameraPosRef.current = new THREE.Vector3(4.2, 2.6, 5.2);
      targetLookAtRef.current = new THREE.Vector3(0, 1.35, 0);
    }
    requestDrawRef.current();
  }, [modality]);

  // Keyboard navigation for explorer
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') return;

      if (e.key === 'h' || e.key === 'H') {
        setHudCollapsed((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        resetCamera();
      } else if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        const hs = activeScene?.hotspots[idx];
        if (hs) focusHotspot(hs);
      } else if (
        controlsRef.current &&
        cameraRef.current &&
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
      ) {
        e.preventDefault();
        const cam = cameraRef.current;
        const ctrl = controlsRef.current;
        const offset = cam.position.clone().sub(ctrl.target);
        const spherical = new THREE.Spherical().setFromVector3(offset);
        if (e.key === 'ArrowLeft') spherical.theta += 0.14;
        if (e.key === 'ArrowRight') spherical.theta -= 0.14;
        if (e.key === 'ArrowUp') spherical.phi = Math.max(0.25, spherical.phi - 0.1);
        if (e.key === 'ArrowDown') spherical.phi = Math.min(Math.PI - 0.25, spherical.phi + 0.1);
        offset.setFromSpherical(spherical);
        cam.position.copy(ctrl.target).add(offset);
        ctrl.update();
        requestDrawRef.current();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeScene, focusHotspot, resetCamera]);

  // Main Three.js scene lifecycle (handles photo_360 + interactive_3d)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !webglSupported || modality === 'video_360' || modality === 'webxr_vr') {
      return;
    }

    let disposed = false;
    let rafId = 0;
    let needsRender = true;
    let isPointerActive = false;

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(360, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.xr.enabled = xrVrSupported;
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
    const camera = new THREE.PerspectiveCamera(
      modality === 'photo_360' ? 68 : 44,
      width / height,
      0.1,
      100,
    );
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controlsRef.current = controls;

    let cleanEnv: (() => void) | null = null;
    let monumentAssembly: MonumentAssembly | null = null;
    let sphereTexture: THREE.Texture | null = null;
    let sphereGeo: THREE.BufferGeometry | null = null;
    let sphereMat: THREE.MeshBasicMaterial | null = null;
    let shadowMesh: THREE.Mesh | null = null;
    const hotspotDisposables: Array<{ dispose: () => void }> = [];

    hotspotMeshesRef.current = [];

    const requestDraw = () => {
      needsRender = true;
    };
    requestDrawRef.current = requestDraw;

    if (modality === 'photo_360') {
      scene.background = new THREE.Color('#1c1917');
      camera.position.set(0, 0, 0.15);
      controls.target.set(0, 0, 0);
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.rotateSpeed = -0.45;
      controls.update();

      setLoadProgress(15);
      sphereGeo = new THREE.SphereGeometry(20, 48, 32);
      sphereGeo.scale(-1, 1, 1);

      const loader = new THREE.TextureLoader();
      loader.load(
        activeScene.panoramaImageUrl,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          sphereTexture = tex;
          sphereMat = new THREE.MeshBasicMaterial({ map: tex });
          const sphere = new THREE.Mesh(sphereGeo!, sphereMat);
          scene.add(sphere);
          setLoadProgress(100);
          requestDraw();
        },
        (progressEvent) => {
          if (progressEvent.total > 0) {
            setLoadProgress(
              Math.min(95, Math.round((progressEvent.loaded / progressEvent.total) * 100)),
            );
          }
        },
        () => {
          setLoadProgress(100);
          requestDraw();
        },
      );
    } else {
      // Interactive 3D Monument Mode
      setLoadProgress(100);
      cleanEnv = setupMonumentEnvironment(scene, renderer, {
        transparentBg: false,
        isSoftwareGl,
      });

      camera.position.set(4.2, 2.6, 5.2);
      controls.target.set(0, 1.35, 0);
      controls.minDistance = 2.4;
      controls.maxDistance = 10.5;
      controls.maxPolarAngle = Math.PI * 0.485;
      controls.enablePan = true;
      controls.update();

      shadowMesh = createContactShadowPlane();
      scene.add(shadowMesh);

      monumentAssembly = buildHeritageMonument(activeScene.archetype3d, renderer);
      scene.add(monumentAssembly.rootGroup);
    }

    // Raycastable interactive hotspot beacons
    const beaconGeo = new THREE.SphereGeometry(modality === 'photo_360' ? 0.34 : 0.11, 16, 12);
    const ringGeo = new THREE.RingGeometry(
      modality === 'photo_360' ? 0.42 : 0.14,
      modality === 'photo_360' ? 0.54 : 0.19,
      24,
    );
    hotspotDisposables.push(beaconGeo, ringGeo);

    for (const hs of activeScene.hotspots) {
      const mat = new THREE.MeshBasicMaterial({
        color: hs.id === activeHotspotId ? 0x9a3412 : 0x1e3a8a,
      });
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xfbf9f5,
        side: THREE.DoubleSide,
      });
      hotspotDisposables.push(mat, ringMat);

      const beacon = new THREE.Mesh(beaconGeo, mat);
      const pos =
        modality === 'photo_360'
          ? yawPitchToVector3(hs.yawDeg, hs.pitchDeg, 13.5)
          : new THREE.Vector3(...hs.position3d);
      beacon.position.copy(pos);
      beacon.userData = { hotspotId: hs.id };

      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.lookAt(camera.position);
      beacon.add(ring);

      scene.add(beacon);
      hotspotMeshesRef.current.push({ id: hs.id, mesh: beacon });
    }

    // Click raycasting on hotspots
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      isPointerActive = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      targetCameraPosRef.current = null;
      targetLookAtRef.current = null;
      requestDraw();
    };

    const handlePointerUp = (e: PointerEvent) => {
      isPointerActive = false;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const meshes = hotspotMeshesRef.current.map((item) => item.mesh);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const hitId = hits[0]?.object?.userData?.hotspotId as string | undefined;
        const found = activeScene.hotspots.find((h) => h.id === hitId);
        if (found) focusHotspot(found);
      }
    };

    const handleControlsChange = () => {
      requestDraw();
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    controls.addEventListener('change', handleControlsChange);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(320, entry.contentRect.width);
      const h = Math.max(360, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestDraw();
    });
    resizeObserver.observe(container);

    let lastTime = performance.now();
    const renderLoop = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(renderLoop);
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      // Smooth damped camera transition when clicking a hotspot or Reset
      if (targetCameraPosRef.current && targetLookAtRef.current) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          targetCameraPosRef.current.x,
          6,
          dt,
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          targetCameraPosRef.current.y,
          6,
          dt,
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          targetCameraPosRef.current.z,
          6,
          dt,
        );

        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          targetLookAtRef.current.x,
          6,
          dt,
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          targetLookAtRef.current.y,
          6,
          dt,
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          targetLookAtRef.current.z,
          6,
          dt,
        );

        if (
          camera.position.distanceTo(targetCameraPosRef.current) < 0.02 &&
          controls.target.distanceTo(targetLookAtRef.current) < 0.02
        ) {
          targetCameraPosRef.current = null;
          targetLookAtRef.current = null;
        }
        needsRender = true;
      }

      if (controls.update()) {
        needsRender = true;
      }

      for (const item of hotspotMeshesRef.current) {
        const ringChild = item.mesh.children[0];
        if (ringChild) {
          ringChild.lookAt(camera.position);
        }
      }

      if (needsRender || isPointerActive || !isSoftwareGl) {
        renderer.render(scene, camera);
        needsRender = false;
      }
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', handleControlsChange);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();

      monumentAssembly?.dispose();
      cleanEnv?.();
      sphereTexture?.dispose();
      sphereGeo?.dispose();
      sphereMat?.dispose();
      if (shadowMesh) {
        shadowMesh.geometry.dispose();
        (shadowMesh.material as THREE.MeshBasicMaterial).map?.dispose();
        (shadowMesh.material as THREE.Material).dispose();
      }
      for (const d of hotspotDisposables) {
        d.dispose();
      }
      renderer.dispose();
    };
  }, [activeScene, activeHotspotId, modality, webglSupported, isSoftwareGl, xrVrSupported, focusHotspot]);

  // Update hotspot beacon highlight color smoothly
  useEffect(() => {
    for (const item of hotspotMeshesRef.current) {
      const mat = item.mesh.material as THREE.MeshBasicMaterial;
      mat.color.setHex(item.id === activeHotspotId ? 0x9a3412 : 0x1e3a8a);
    }
    requestDrawRef.current();
  }, [activeHotspotId]);

  function toggleNarration() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (narrationPlaying) {
      window.speechSynthesis.cancel();
      setNarrationPlaying(false);
      return;
    }
    const text = locale === 'hi' ? activeScene.audioGuideHi : activeScene.audioGuideEn;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = locale === 'hi' ? 'hi-IN' : 'en-IN';
    utter.rate = 0.96;
    utter.onend = () => setNarrationPlaying(false);
    utter.onerror = () => setNarrationPlaying(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setNarrationPlaying(true);
  }

  function toggleAmbientSound() {
    if (ambientPlaying) {
      audioCtxRef.current?.close().catch(() => {});
      audioCtxRef.current = null;
      setAmbientPlaying(false);
      return;
    }

    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.gain.value = 0.035;
      gain.connect(ctx.destination);

      const freqs = [146.83, 220.0, 293.66]; // gentle warm tanpura-inspired fifth drone
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        osc.connect(gain);
        osc.start();
      }
      audioCtxRef.current = ctx;
      setAmbientPlaying(true);
    } catch {
      setAmbientPlaying(false);
    }
  }

  async function launchWebXrVrSession() {
    if (!xrVrSupported || !navigator.xr || !rendererRef.current) {
      setXrMessage(locale === 'hi' ? activeScene.externalHeadsetNoteHi : activeScene.externalHeadsetNoteEn);
      return;
    }
    try {
      const session = await navigator.xr.requestSession('immersive-vr', {
        optionalFeatures: ['local-floor', 'bounded-floor'],
      });
      setXrActive(true);
      await rendererRef.current.xr.setSession(session);
      session.addEventListener('end', () => {
        setXrActive(false);
        setXrMessage(null);
      });
    } catch (err) {
      setXrMessage(
        err instanceof Error ? err.message : 'Unable to start immersive-vr session.',
      );
    }
  }

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <header className="space-y-4 border-b border-[#E4DDD0] pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#1E3A8A]">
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
            href={`/${locale}/ar?model=${encodeURIComponent(activeScene.destinationSlug)}`}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border border-[#D6CEBE] bg-[#F3EFE7] px-4 py-2 text-xs font-semibold text-[#9A3412] hover:bg-[#E4DDD0] transition-colors whitespace-nowrap shrink-0"
          >
            <Box className="h-4 w-4" />
            {copy.arStudioLink}
          </Link>
        </div>
      </header>

      {/* Scene & Modality Selectors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={copy.scenesHeading}>
          {scenes.map((scene, idx) => {
            const active = idx === activeSceneIdx;
            return (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSceneIdx(idx)}
                className={`rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                    : 'border-[#D6CEBE] bg-[#F3EFE7] text-[#1C1917] hover:bg-[#E4DDD0]'
                }`}
              >
                {locale === 'hi' ? scene.titleHi : scene.titleEn}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'photo_360', label: copy.photo360Tab, icon: Eye },
              { id: 'video_360', label: copy.video360Tab, icon: VideoOff },
              { id: 'interactive_3d', label: copy.model3dTab, icon: Box },
              { id: 'webxr_vr', label: copy.webxrVrTab, icon: Compass },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = modality === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setModality(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                    : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EFE7]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Spatial Viewport Stage */}
      <div className="relative overflow-hidden rounded-lg border border-[#D6CEBE] bg-[#1C1917]">
        {/* Top Minimal Title Strip (zero heavy occlusion) */}
        <div className="flex items-center justify-between gap-4 border-b border-[#D6CEBE]/25 bg-[#1C1917] px-4 py-2.5 text-xs text-[#FBF9F5]">
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#FDBA74] block">
              {locale === 'hi' ? activeScene.locationLabelHi : activeScene.locationLabelEn}
            </span>
            <span className="font-semibold truncate block">
              {locale === 'hi' ? activeScene.titleHi : activeScene.titleEn}
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#D6CEBE] shrink-0">
            {activeScene.licenseCode} · {activeScene.creatorAttribution}
          </span>
        </div>

        {/* Viewport Body */}
        {modality === 'video_360' ? (
          <div className="flex h-[460px] flex-col items-center justify-center bg-[#F3EFE7] px-6 text-center text-[#1C1917]">
            <VideoOff className="h-9 w-9 text-[#9A3412] mb-3" />
            <h2 className="font-display text-2xl font-semibold">
              {locale === 'hi' ? '360° वीडियो अभी उपलब्ध नहीं है' : '360° Video Not Published Yet'}
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#57534E]">
              {locale === 'hi' ? activeScene.video360NoteHi : activeScene.video360NoteEn}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button type="button" onClick={() => setModality('photo_360')}>
                {copy.photo360Tab}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setModality('interactive_3d')}>
                {copy.model3dTab}
              </Button>
            </div>
          </div>
        ) : modality === 'webxr_vr' ? (
          <div className="flex h-[460px] flex-col items-center justify-center bg-[#F3EFE7] px-6 text-center text-[#1C1917]">
            <Compass className="h-9 w-9 text-[#1E3A8A] mb-3" />
            <h2 className="font-display text-2xl font-semibold">{copy.headsetNoteTitle}</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#57534E]">
              {locale === 'hi' ? activeScene.externalHeadsetNoteHi : activeScene.externalHeadsetNoteEn}
            </p>
            <div className="mt-4 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 font-mono text-xs text-[#1C1917]">
              navigator.xr immersive-vr:{' '}
              {xrVrSupported ? 'HARDWARE DETECTED' : 'NOT SUPPORTED ON THIS BROWSER'}
            </div>
            {xrMessage ? (
              <p className="mt-2 text-xs text-[#9A3412] max-w-lg">{xrMessage}</p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              {xrVrSupported ? (
                <Button type="button" onClick={() => void launchWebXrVrSession()}>
                  {xrActive ? 'VR Session Running' : 'Enter WebXR VR Headset'}
                </Button>
              ) : null}
              <Button type="button" variant="secondary" onClick={() => setModality('interactive_3d')}>
                {copy.model3dTab}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setModality('photo_360')}>
                {copy.photo360Tab}
              </Button>
            </div>
          </div>
        ) : !webglSupported ? (
          <div className="bg-[#F3EFE7] p-6 space-y-4">
            <div className="flex items-start gap-2.5 text-xs text-[#9A3412]">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{copy.webglUnavailableTitle}</p>
                <p className="text-[#57534E]">{copy.webglUnavailableBody}</p>
              </div>
            </div>
            <img
              src={activeScene.panoramaImageUrl}
              alt={locale === 'hi' ? activeScene.titleHi : activeScene.titleEn}
              className="h-[360px] w-full rounded-md object-cover border border-[#D6CEBE]"
            />
          </div>
        ) : (
          <div className="relative h-[460px] sm:h-[540px] w-full">
            <div
              ref={containerRef}
              aria-label="Interactive Three.js spatial viewport"
              className="h-full w-full cursor-grab active:cursor-grabbing"
            />

            {loadProgress < 100 ? (
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#1C1917]/50">
                <div
                  className="h-full bg-[#9A3412] transition-all duration-200"
                  style={{ width: `${loadProgress}%` }}
                />
              </div>
            ) : null}

            {/* Collapsible Bottom Dock HUD (zero center occlusion, zero backdrop-blur) */}
            <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-2 pointer-events-none">
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-xs text-[#1C1917] shadow-sm">
                <button
                  type="button"
                  onClick={() => setHudCollapsed((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 font-mono text-[11px] text-[#57534E] hover:bg-[#F3EFE7] cursor-pointer"
                  aria-label="Toggle HUD controls"
                >
                  {hudCollapsed ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                  HUD
                </button>

                {!hudCollapsed ? (
                  <>
                    <button
                      type="button"
                      onClick={resetCamera}
                      className="inline-flex items-center gap-1 rounded border border-[#D6CEBE] bg-[#F3EFE7] px-2.5 py-1 font-medium hover:bg-[#E4DDD0] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {copy.resetView}
                    </button>

                    <button
                      type="button"
                      onClick={toggleNarration}
                      className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 font-medium cursor-pointer ${
                        narrationPlaying
                          ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                          : 'border-[#D6CEBE] bg-[#F3EFE7] hover:bg-[#E4DDD0]'
                      }`}
                    >
                      <Headphones className="h-3.5 w-3.5" />
                      {narrationPlaying ? copy.audioGuideStop : copy.audioGuideStart}
                    </button>

                    <button
                      type="button"
                      onClick={toggleAmbientSound}
                      className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 font-medium cursor-pointer ${
                        ambientPlaying
                          ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FBF9F5]'
                          : 'border-[#D6CEBE] bg-[#F3EFE7] hover:bg-[#E4DDD0]'
                      }`}
                    >
                      {ambientPlaying ? (
                        <Volume2 className="h-3.5 w-3.5" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5" />
                      )}
                      {copy.ambientToggle}
                    </button>
                  </>
                ) : null}
              </div>

              {!hudCollapsed ? (
                <p className="rounded bg-[#1C1917]/85 px-2.5 py-1 font-mono text-[10px] text-[#FBF9F5]">
                  {copy.controlsHint}
                </p>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {/* Hotspots & Provenance Strip Below Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            {copy.hotspotsTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {activeScene.hotspots.map((hs, idx) => {
              const selected = hs.id === activeHotspot?.id;
              return (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => focusHotspot(hs)}
                  className={`text-left rounded-lg border p-3.5 transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#9A3412] bg-[#F3EFE7]'
                      : 'border-[#E4DDD0] bg-[#FBF9F5] hover:border-[#9A3412]/50'
                  }`}
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#9A3412]">
                    #{idx + 1} · {hs.verificationTag.replace(/_/g, ' ')}
                  </p>
                  <h3 className="mt-1 font-semibold text-sm text-[#1C1917]">
                    {locale === 'hi' ? hs.titleHi : hs.titleEn}
                  </h3>
                </button>
              );
            })}
          </div>

          {activeHotspot ? (
            <div className="rounded-lg border border-[#D6CEBE] bg-[#F3EFE7] p-5 space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#1E3A8A]">
                {activeHotspot.verificationTag.replace(/_/g, ' ')}
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                {locale === 'hi' ? activeHotspot.titleHi : activeHotspot.titleEn}
              </h3>
              <p className="text-sm leading-relaxed text-[#57534E]">
                {locale === 'hi' ? activeHotspot.detailHi : activeHotspot.detailEn}
              </p>
            </div>
          ) : null}
        </section>

        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-5 space-y-2.5 text-xs text-[#57534E]">
            <div className="flex items-center gap-2 font-semibold text-[#1C1917]">
              <Info className="h-4 w-4 text-[#9A3412]" />
              <span>{locale === 'hi' ? 'मीडिया एवं प्रामाणिकता विवरण' : 'Modality & Media Disclosure'}</span>
            </div>
            <p className="leading-relaxed">
              {locale === 'hi' ? activeScene.mediaDisclosureHi : activeScene.mediaDisclosureEn}
            </p>
            <p className="leading-relaxed pt-2 border-t border-[#E4DDD0]">
              {locale === 'hi' ? activeScene.audioGuideHi : activeScene.audioGuideEn}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/destinations/${activeScene.destinationSlug}`}
                className="font-semibold text-[#9A3412] hover:underline"
              >
                {locale === 'hi' ? 'गंतव्य लेख पढ़ें' : 'Read Full Destination Dossier'}
              </Link>
              <Link
                href={`/${locale}/ar?model=${encodeURIComponent(activeScene.destinationSlug)}`}
                className="font-semibold text-[#1E3A8A] hover:underline"
              >
                {copy.arStudioLink}
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
