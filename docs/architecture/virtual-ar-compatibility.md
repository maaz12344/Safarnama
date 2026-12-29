# Safarnama Virtual Explorer (Phase 7) & Heritage AR Studio (Phase 8) Architecture

## 1. Engine Decision: Direct `three` vs React Three Fiber

Safarnama uses **direct imperative `three`** (`THREE.WebGLRenderer`, `OrbitControls`, `RoomEnvironment`, `GLTFExporter`, `WebGLRenderTarget`) encapsulated cleanly inside isolated React client components (`VirtualExplorerWorkspace.tsx`, `ArHeritageWorkspace.tsx`, `monuments-3d.ts`) rather than `@react-three/fiber`.

**Why:**
- React 19 / Next.js App Router peer compatibility stays deterministic without custom reconciler mismatches.
- Explicit resource lifecycle ownership (`dispose()` on geometries, materials, procedural `CanvasTexture`, and PMREM targets) prevents GPU memory leaks when switching between heritage sites.
- Clean support for software-WebGL fallback (`isSoftwareGl` probe), demand-driven frame pacing, `navigator.xr.isSessionSupported('immersive-vr' | 'immersive-ar')`, and transparent `alpha: true` camera passthrough overlays.

## 2. Modality & Archaeological Honesty Boundaries

### Phase 7 — Virtual Explorer (`/[locale]/virtual`)
Each scene (`GET /api/v1/virtual/scenes`) separates modalities transparently:
- **360° Study Photo (`photo_360`):** Equirectangular plates mapped inside an inverted `SphereGeometry` with raycasted hotspot pins, progressive load bar, keyboard (`Arrow` keys, `1–3`, `R`, `H`) & touch controls, plus bilingual `speechSynthesis` narration and optional Web Audio ambient sound.
- **360° Video (`video_360`):** Explicitly flagged `video360Available: false` until licensed equirectangular sphere video is cleared; static plates are never disguised as 360° video.
- **Interactive 3D (`interactive_3d`):** Multi-part procedural monuments (`hampi_chariot`, `konark_temple`, `ladakh_chorten`) with procedural masonry textures and damped camera focus animations (`THREE.MathUtils.damp`).
- **WebXR VR (`webxr_vr`):** Runtime-probed via `navigator.xr.isSessionSupported('immersive-vr')`. Active headset session launch appears only when supported; standard desktop/mobile browsers receive honest status feedback rather than non-functional VR buttons.

### Phase 8 — Heritage AR Studio (`/[locale]/ar`)
Each reconstruction (`GET /api/v1/virtual/ar-reconstructions`) separates:
- **`verified_extant` group:** Surviving documented masonry grounded flush at `y = 0` (e.g., Hampi stone chariot plinth & wheels, Konark Jagamohana & chariot platform, Ladakh stupa base & bumpa).
- **`interpretive_reconstruction` group:** Hypothetical lost or educational elements (Hampi dismantled brick *vimana*, Konark collapsed *Rekha Deula* spire, Ladakh timber *rabse* joinery) controllable via visibility checkbox and an **Exploded Layer Separation** slider (`THREE.MathUtils.damp`).
- **Launch Modes:**
  1. **3D Tabletop Study** (universal WebGL baseline; static fallback if WebGL is disabled).
  2. **Camera Overlay (Experimental)** via explicit `getUserMedia` rear-camera consent, rendered behind transparent WebGL with scale controls and instant track cleanup.
  3. **WebXR `immersive-ar`** activated strictly when hardware `isSessionSupported('immersive-ar')` returns `true`.
  4. **On-Device `.GLB` Export** generated via `GLTFExporter` for external Android Scene Viewer / desktop inspection.

## 3. Browser & Hardware Verification Scope

| Capability / Environment | Desktop Browser | Mobile Android (Chrome + ARCore) | Mobile iOS (Safari) | Dedicated VR Headset (Quest Browser) | Headless / Automated Checks |
|---|---|---|---|---|---|
| 360° Photo & 3D Monument Orbit | Verified architecture & WebGL lifecycle | Touch orbit & pinch ready (not tested on physical hardware) | Touch orbit ready (not tested on physical hardware) | 2D screen + WebXR path ready | Software WebGL safe fallback tested; Vitest API verified |
| WebXR `immersive-vr` / `immersive-ar` | Correctly reports unavailable | Supported where ARCore + Chrome WebXR enabled (untested on hardware) | Unsupported natively (`navigator.xr` absent) | Supported via Quest WebXR runtime (untested on headset hardware) | Mocked/absent `navigator.xr` handled cleanly |
| Camera Overlay (`getUserMedia`) | Webcam overlay supported with permission | Rear `environment` camera (`playsInline`) | Requires HTTPS/localhost + user gesture | N/A | Tested for non-throwing graceful fallback when denied/absent |

> **Honest verification disclosure:**Automated checks verify NestJS endpoints, Three.js module compilation, SSR HTML delivery, and graceful fallback when `navigator.xr` or `GEMINI_API_KEY` are absent. Physical VR headset sessions and physical smartphone ARCore/ARKit plane tracking require real hardware devices and were not executed inside this Linux server container.
