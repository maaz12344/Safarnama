'use client';

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

export type MonumentArchetype = 'hampi_chariot' | 'konark_temple' | 'ladakh_chorten';

export interface WebGlProbeResult {
  supported: boolean;
  isSoftwareGl: boolean;
  rendererInfo: string;
}

export interface MonumentAssembly {
  rootGroup: THREE.Group;
  extantGroup: THREE.Group;
  interpretiveGroup: THREE.Group;
  dispose: () => void;
}

export function probeWebGlEnvironment(): WebGlProbeResult {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false, rendererInfo: 'SSR' };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    if (!gl) {
      return { supported: false, isSoftwareGl: false, rendererInfo: 'WebGL unavailable' };
    }

    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererInfo = debugExt
      ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || '')
      : String(gl.getParameter(gl.RENDERER) || '');
    const isSoftwareGl = /swiftshader|llvmpipe|software rasterizer|mesa offscreen/i.test(
      rendererInfo,
    );

    return {
      supported: true,
      isSoftwareGl,
      rendererInfo: rendererInfo || 'Standard WebGL Context',
    };
  } catch {
    return { supported: false, isSoftwareGl: false, rendererInfo: 'WebGL blocked' };
  }
}

function makeMasonryTexture(
  baseColor: string,
  fleckColor: string,
  jointColor: string,
  renderer?: THREE.WebGLRenderer,
  repeat = 2,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle stone block courses
    ctx.strokeStyle = jointColor;
    ctx.lineWidth = 2;
    for (let y = 32; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();

      const offset = (y / 32) % 2 === 0 ? 0 : 32;
      for (let x = offset; x < 256; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y - 32);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    }

    // Deterministic mineral grain
    ctx.fillStyle = fleckColor;
    let seed = 42;
    for (let i = 0; i < 600; i += 1) {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      const rx = (seed % 256) | 0;
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      const ry = (seed % 256) | 0;
      ctx.fillRect(rx, ry, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  if (renderer) {
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  return texture;
}

export function createContactShadowPlane(): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(28, 25, 23, 0.36)');
    grad.addColorStop(0.55, 'rgba(28, 25, 23, 0.14)');
    grad.addColorStop(1, 'rgba(28, 25, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.005;
  mesh.name = 'contact_shadow_disk';
  return mesh;
}

export function setupMonumentEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  options: { transparentBg: boolean; isSoftwareGl: boolean },
): () => void {
  const disposables: Array<{ dispose: () => void }> = [];

  if (!options.transparentBg) {
    scene.background = new THREE.Color('#efe7d8');
    scene.fog = new THREE.Fog('#efe7d8', 11, 24);
  } else {
    scene.background = null;
    scene.fog = null;
  }

  const hemi = new THREE.HemisphereLight(0xfff4e0, 0x7c6f60, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe7c2, 1.75);
  keyLight.position.set(5.5, 8.5, 6.2);
  if (!options.isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xcbd9f0, 0.55);
  rimLight.position.set(-5.0, 4.0, -5.5);
  scene.add(rimLight);

  let envRT: THREE.WebGLRenderTarget | null = null;
  if (!options.isSoftwareGl) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    room.dispose();
    pmrem.dispose();
    disposables.push(envRT);
  }

  return () => {
    for (const d of disposables) {
      d.dispose();
    }
  };
}

function makeWheelMesh(
  radius: number,
  thickness: number,
  material: THREE.Material,
  axleMat: THREE.Material,
): THREE.Group {
  const wheel = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, thickness, 12, 28),
    material,
  );
  rim.rotation.y = Math.PI / 2;
  wheel.add(rim);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, thickness * 2.2, 16),
    axleMat,
  );
  hub.rotation.z = Math.PI / 2;
  wheel.add(hub);

  for (let i = 0; i < 4; i += 1) {
    const spoke = new THREE.Mesh(
      new THREE.CylinderGeometry(thickness * 0.45, thickness * 0.45, radius * 1.85, 8),
      material,
    );
    spoke.rotation.x = (i * Math.PI) / 4;
    wheel.add(spoke);
  }

  return wheel;
}

export function buildHeritageMonument(
  archetype: MonumentArchetype,
  renderer?: THREE.WebGLRenderer,
  options?: { highlightInterpretive?: boolean },
): MonumentAssembly {
  const rootGroup = new THREE.Group();
  rootGroup.name = `monument_${archetype}`;

  const extantGroup = new THREE.Group();
  extantGroup.name = 'verified_extant_masonry';

  const interpretiveGroup = new THREE.Group();
  interpretiveGroup.name = 'interpretive_reconstruction_layer';

  const disposables: Array<{ dispose: () => void }> = [];
  const highlightInterpretive = Boolean(options?.highlightInterpretive);

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.push(t);
    return t;
  };

  if (archetype === 'hampi_chariot') {
    const graniteTex = trackTex(
      makeMasonryTexture('#b8a58b', '#8d7a62', '#9c886e', renderer, 2),
    );
    const darkGraniteTex = trackTex(
      makeMasonryTexture('#8f7d67', '#6c5c49', '#776652', renderer, 2),
    );
    const brickStuccoTex = trackTex(
      makeMasonryTexture('#c26e45', '#9a4622', '#b25932', renderer, 2),
    );

    const graniteMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: graniteTex,
        roughness: 0.88,
        metalness: 0.04,
      }),
    );
    const darkGraniteMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: darkGraniteTex,
        roughness: 0.84,
        metalness: 0.06,
      }),
    );
    const interpretiveMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: brickStuccoTex,
        color: highlightInterpretive ? 0xe08f5c : 0xb87654,
        roughness: 0.72,
        metalness: 0.06,
        transparent: highlightInterpretive,
        opacity: highlightInterpretive ? 0.88 : 1,
      }),
    );
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc9963b,
        roughness: 0.35,
        metalness: 0.82,
      }),
    );

    // Base granite courtyard plinth (y = 0)
    const lowerPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 0.24, 2.85)), darkGraniteMat);
    lowerPlinth.position.y = 0.12;
    extantGroup.add(lowerPlinth);

    const upperPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.85, 0.56, 2.15)), graniteMat);
    upperPlinth.position.set(0, 0.52, -0.1);
    extantGroup.add(upperPlinth);

    // Sculpted front staircase & guardian elephants
    const stairBlock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.36, 0.55)), graniteMat);
    stairBlock.position.set(0, 0.42, 1.15);
    extantGroup.add(stairBlock);

    for (const side of [-0.68, 0.68]) {
      const elephantBody = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.32, 0.34, 0.52)),
        darkGraniteMat,
      );
      elephantBody.position.set(side, 0.41, 1.12);
      extantGroup.add(elephantBody);

      const elephantTrunk = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.055, 0.04, 0.28, 10)),
        darkGraniteMat,
      );
      elephantTrunk.position.set(side, 0.35, 1.42);
      elephantTrunk.rotation.x = 0.35;
      extantGroup.add(elephantTrunk);
    }

    // 4 sculpted lotus wheels resting on plinth flanks
    const wheelOffsets: Array<[number, number]> = [
      [-1.02, 0.45],
      [1.02, 0.45],
      [-1.02, -0.65],
      [1.02, -0.65],
    ];
    for (const [wx, wz] of wheelOffsets) {
      const w = makeWheelMesh(0.42, 0.065, darkGraniteMat, graniteMat);
      w.position.set(wx, 0.48, wz);
      extantGroup.add(w);
    }

    // Sanctum chamber + 4 corner pillars + kapota eaves cornice
    const sanctumWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 1.25, 1.42)), graniteMat);
    sanctumWall.position.set(0, 1.42, -0.15);
    extantGroup.add(sanctumWall);

    const doorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.88, 0.14)), darkGraniteMat);
    doorFrame.position.set(0, 1.24, 0.54);
    extantGroup.add(doorFrame);

    for (const px of [-0.72, 0.72]) {
      for (const pz of [-0.84, 0.54]) {
        const pillar = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.08, 0.095, 1.32, 12)),
          darkGraniteMat,
        );
        pillar.position.set(px, 1.46, pz);
        extantGroup.add(pillar);
      }
    }

    const cornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.88, 0.18, 1.88)), darkGraniteMat);
    cornice.position.set(0, 2.14, -0.15);
    extantGroup.add(cornice);

    // Interpretive dismantled 19th-c brick-and-stucco shikhara tower
    const tier1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 0.52, 1.36)), interpretiveMat);
    tier1.position.set(0, 2.49, -0.15);
    interpretiveGroup.add(tier1);

    const tier2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.96, 0.44, 0.96)), interpretiveMat);
    tier2.position.set(0, 2.97, -0.15);
    interpretiveGroup.add(tier2);

    const dome = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.46, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      interpretiveMat,
    );
    dome.position.set(0, 3.16, -0.15);
    interpretiveGroup.add(dome);

    const kalasha = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.34, 12)), brassMat);
    kalasha.position.set(0, 3.74, -0.15);
    interpretiveGroup.add(kalasha);
  } else if (archetype === 'konark_temple') {
    const khondaliteTex = trackTex(
      makeMasonryTexture('#9c7b59', '#73573c', '#826447', renderer, 2),
    );
    const darkSandstoneTex = trackTex(
      makeMasonryTexture('#705a46', '#4f3e30', '#5e4937', renderer, 2),
    );
    const extantMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: khondaliteTex,
        roughness: 0.9,
        metalness: 0.03,
      }),
    );
    const plinthDarkMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: darkSandstoneTex,
        roughness: 0.88,
        metalness: 0.04,
      }),
    );
    const interpretiveRekhaMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: highlightInterpretive ? 0xd97706 : 0xa67c52,
        roughness: 0.65,
        metalness: 0.05,
        transparent: true,
        opacity: highlightInterpretive ? 0.56 : 0.78,
        wireframe: false,
      }),
    );
    const interpretiveWireMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x9a3412,
        wireframe: true,
        transparent: true,
        opacity: highlightInterpretive ? 0.48 : 0.2,
      }),
    );

    // Massive carved chariot terrace (flush y = 0)
    const terrace = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.62, 2.2)), plinthDarkMat);
    terrace.position.set(-0.2, 0.31, 0);
    extantGroup.add(terrace);

    // 6 pairs of sculpted chariot wheels along north & south edges
    const wheelXs = [-1.45, -0.7, 0.05, 0.8, 1.35];
    for (const wx of wheelXs) {
      for (const wz of [-1.14, 1.14]) {
        const w = makeWheelMesh(0.28, 0.045, extantMat, plinthDarkMat);
        w.rotation.y = Math.PI / 2;
        w.position.set(wx, 0.34, wz);
        extantGroup.add(w);
      }
    }

    // Extant Jagamohana body (east side)
    const jagaBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 1.05, 1.48)), extantMat);
    jagaBody.position.set(0.68, 1.14, 0);
    extantGroup.add(jagaBody);

    // Three stepped pidha roof tiers
    const pidhaSpecs = [
      { size: 1.56, h: 0.24, y: 1.78 },
      { size: 1.24, h: 0.24, y: 2.04 },
      { size: 0.9, h: 0.24, y: 2.3 },
    ];
    for (const tier of pidhaSpecs) {
      const mesh = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(tier.size, tier.h, tier.size)),
        extantMat,
      );
      mesh.position.set(0.68, tier.y, 0);
      extantGroup.add(mesh);
    }

    const jagaAmalaka = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.38, 0.2, 16)),
      plinthDarkMat,
    );
    jagaAmalaka.position.set(0.68, 2.52, 0);
    extantGroup.add(jagaAmalaka);

    // Collapsed western Rekha Deula foundation stub (verified extant)
    const sanctumStub = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.36, 0.56, 1.42)),
      plinthDarkMat,
    );
    sanctumStub.position.set(-0.92, 0.9, 0);
    extantGroup.add(sanctumStub);

    // Hypothetical lost Rekha Deula curvilinear sanctuary spire (interpretive layer)
    const spireTiers = [
      { rTop: 0.62, rBot: 0.72, h: 0.72, y: 1.54 },
      { rTop: 0.5, rBot: 0.62, h: 0.72, y: 2.26 },
      { rTop: 0.34, rBot: 0.5, h: 0.68, y: 2.96 },
    ];
    for (const s of spireTiers) {
      const solid = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(s.rTop, s.rBot, s.h, 8)),
        interpretiveRekhaMat,
      );
      solid.rotation.y = Math.PI / 8;
      solid.position.set(-0.92, s.y, 0);
      interpretiveGroup.add(solid);

      const wire = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(s.rTop * 1.01, s.rBot * 1.01, s.h, 8)),
        interpretiveWireMat,
      );
      wire.rotation.y = Math.PI / 8;
      wire.position.set(-0.92, s.y, 0);
      interpretiveGroup.add(wire);
    }

    const rekhaAmalaka = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.28, 0.09, 10, 18)),
      interpretiveRekhaMat,
    );
    rekhaAmalaka.rotation.x = Math.PI / 2;
    rekhaAmalaka.position.set(-0.92, 3.4, 0);
    interpretiveGroup.add(rekhaAmalaka);
  } else {
    // ladakh_chorten
    const whitewashTex = trackTex(
      makeMasonryTexture('#f2ede2', '#d9d0c1', '#e0d6c6', renderer, 2),
    );
    const slateTex = trackTex(
      makeMasonryTexture('#6d685f', '#4e4a44', '#5c5750', renderer, 2),
    );
    const timberTex = trackTex(
      makeMasonryTexture('#784421', '#542e15', '#643719', renderer, 1),
    );

    const whiteMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: whitewashTex,
        roughness: 0.92,
        metalness: 0.02,
      }),
    );
    const slateMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: slateTex,
        roughness: 0.86,
        metalness: 0.04,
      }),
    );
    const ochreTrimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9e3223,
        roughness: 0.78,
        metalness: 0.05,
      }),
    );
    const timberMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: timberTex,
        color: highlightInterpretive ? 0xa35c2a : 0x7a441e,
        roughness: 0.72,
        metalness: 0.05,
      }),
    );
    const gildedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd4a03c,
        roughness: 0.3,
        metalness: 0.84,
      }),
    );

    // Mani stone courtyard terrace flush y = 0
    const courtyard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.2, 2.8)), slateMat);
    courtyard.position.y = 0.1;
    extantGroup.add(courtyard);

    // Stepped throne base
    const throne1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.42, 1.75)), whiteMat);
    throne1.position.y = 0.41;
    extantGroup.add(throne1);

    const ochreBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.12, 1.8)), ochreTrimMat);
    ochreBand.position.y = 0.68;
    extantGroup.add(ochreBand);

    const throne2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 0.34, 1.36)), whiteMat);
    throne2.position.y = 0.91;
    extantGroup.add(throne2);

    // Bumpa rounded dome & harmika box
    const bumpaBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.56, 0.66, 0.72, 24)),
      whiteMat,
    );
    bumpaBody.position.y = 1.44;
    extantGroup.add(bumpaBody);

    const bumpaCrown = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.56, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2)),
      whiteMat,
    );
    bumpaCrown.position.y = 1.8;
    extantGroup.add(bumpaCrown);

    const harmika = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.26, 0.52)), ochreTrimMat);
    harmika.position.y = 2.44;
    extantGroup.add(harmika);

    // Interpretive layer: 13-ringed spire + timber rabse monastic gallery projection
    const spireCone = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.24, 0.85, 16)),
      gildedMat,
    );
    spireCone.position.y = 2.99;
    interpretiveGroup.add(spireCone);

    const sunMoon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 14, 10)), gildedMat);
    sunMoon.position.y = 3.49;
    interpretiveGroup.add(sunMoon);

    // Timber rabse balcony & carved corbels flanking the rear terrace
    const timberPlatform = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.65, 0.14, 0.55)),
      timberMat,
    );
    timberPlatform.position.set(0, 1.35, -1.08);
    interpretiveGroup.add(timberPlatform);

    const timberRail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.55, 0.42, 0.08)),
      timberMat,
    );
    timberRail.position.set(0, 1.62, -1.31);
    interpretiveGroup.add(timberRail);

    for (const bx of [-0.65, 0, 0.65]) {
      const corbel = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.12, 0.36, 0.42)),
        timberMat,
      );
      corbel.position.set(bx, 1.15, -1.06);
      interpretiveGroup.add(corbel);
    }
  }

  rootGroup.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  rootGroup.add(extantGroup);
  rootGroup.add(interpretiveGroup);

  return {
    rootGroup,
    extantGroup,
    interpretiveGroup,
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}

export async function exportMonumentAsGlb(
  group: THREE.Object3D,
  filename: string,
): Promise<void> {
  const exporter = new GLTFExporter();
  const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      group,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          const jsonText = JSON.stringify(result);
          resolve(new TextEncoder().encode(jsonText).buffer);
        }
      },
      (err) => reject(err),
      { binary: true },
    );
  });

  const blob = new Blob([buffer], { type: 'model/gltf-binary' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename.endsWith('.glb') ? filename : `${filename}.glb`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
