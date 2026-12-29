# Risks, Cost Considerations, Licensing & Dependencies — Safarnama

**Document Path:** `docs/architecture/risks-and-dependencies.md`  
**Phase:** Phase 0 (Technical Validation)  
**Date:** 2026-12-29

---

## 1. Technical & Product Risk Register

| ID | Risk | Likelihood | Impact | Mitigation & Contingency |
|---|---|---|---|---|
| **R-01** | **Unverified or fabricated historical/practical data** (incorrect opening hours, fees, or safety advice) | Medium | High | Enforce mandatory `content_sources` links + named reviewer sign-off before `published` state; never allow AI outputs to auto-publish. |
| **R-02** | **Hindi translation gaps or poor Devanagari UX** (observed in benchmark: `incredibleindia.gov.in/hi` 404) | High | High | Store `en` and `hi` in structured translation tables; block silent fallback without an explicit "Translation pending" indicator; test Devanagari wrapping & `pg_trgm` search. |
| **R-03** | **AR/VR device fragmentation & failed camera/WebGL sessions** | High | Medium | Strictly classify `360_panorama` vs. `interactive_3d` vs. `webxr`; probe capabilities via `navigator.xr`; always ship non-AR/non-3D readable fallbacks and accessible summaries. |
| **R-04** | **Slow mobile performance on Indian 4G/3G networks** due to heavy 3D `.glb` or uncompressed photos | High | High | Serve responsive `WebP`/`AVIF` via CDN, lazy-load Three.js/`model-viewer` only on immersive routes, enforce `< 5 MB` optimized `.glb` asset budgets with Draco/Meshopt compression. |
| **R-05** | **Map & routing vendor cost spikes or license restrictions** | Medium | Medium | Isolate behind `IMapProvider` / `IRoutingProvider` adapters; cache static distance matrices; support switching to self-hosted MapLibre/OSM tiles if commercial tile quotas spike. |
| **R-06** | **Scope creep into commercial booking/payments** | Medium | High | Architectural prohibition: exclude checkout/payment modules, PCI scope, and live inventory APIs unless explicitly approved in a future phase change. |
| **R-07** | **Premature infrastructure complexity** (microservices, unused Redis/BullMQ clusters) | Medium | Medium | Maintain a single NestJS Fastify modular monolith + PostgreSQL/PostGIS through Phase 3–5; introduce Redis/BullMQ only when telemetry demonstrates queue/cache necessity. |
| **R-08** | **Location privacy misuse** | Low | High | Request browser GPS only on explicit user action ("Near me"), explain why before prompt, provide manual state/city selector, and never persist precise user coordinates. |

---

## 2. Cost Considerations & FinOps Guardrails

| Infrastructure / Service | Expected Cost Driver | Guardrail / Mitigation |
|---|---|---|
| **PostgreSQL + PostGIS** | Managed DB compute + storage (scales predictably for 36 states/UTs and thousands of attractions) | Keep media binaries out of DB; start on a single managed instance with automated daily backups and restore drills. |
| **Object Storage & CDN** | Egress bandwidth from high-resolution galleries, 360° videos, and `.glb` 3D scenes | Prefer **Cloudflare R2** (zero egress fee) + aggressive CDN caching headers (`immutable` on versioned asset keys). |
| **Maps & Routing APIs** | Per-1,000 map loads, geocoding, and directions matrix calls | Load interactive map tiles on demand (not hidden in background), cluster markers, and cache inter-destination `route_estimates` in PostgreSQL. |
| **Backend AI Provider (Phase 6)** | Input/output LLM tokens + optional embedding generation | Enable only in Phase 6; cap response tokens, apply per-IP/session rate limits, cache common destination Q&A, and set hard monthly spend alerts. |
| **3D & AR Content Production** | Photogrammetry / historical 3D reconstruction commissioning | Limit Phase 7–8 to 2–3 curated pilot monuments first rather than attempting nationwide 3D coverage upfront. |

---

## 3. Licensing, Legal & Content Integrity Matrix

1. **Photography & Editorial Copy:**
   - Do **not** scrape or reuse copyrighted images/descriptions from reference tourism websites (`japan.travel`, `myswitzerland.com`, `newzealand.com`, `incredibleindia.gov.in`, `virtualtourism.in`).
   - Every `media_assets` record must store verified license terms (`CC-BY-SA`, `Government Open Data`, or commissioned license), creator name, and permitted-use scope before publication.
2. **Historical & Monument Facts:**
   - Primary references should cite Archaeological Survey of India (`asi.nic.in`), UNESCO World Heritage Centre, official State/UT tourism boards, and accredited museums.
   - Historical 3D/AR reconstructions must clearly distinguish evidence-based masonry from interpretive reconstruction (`evidence_vs_interpretive_note`).
3. **Map Data & Boundaries:**
   - Any India-focused map layer must comply with official Survey of India / Indian administrative boundary conventions for all 28 States and 8 Union Territories (including Ladakh and Jammu & Kashmir).
   - If using OpenStreetMap data, honor ODbL attribution; if using Mapbox/Google, honor vendor attribution and non-caching terms.

---

## 4. AR & VR Device Support Matrix (Realistic Baseline)

| Experience Type | Desktop Chrome / Edge / Firefox | Android Chrome (Modern) | iOS Safari (Modern) | Older / Low-RAM Mobile |
|---|---|---|---|---|
| **Text + Figure Gallery (Accessible Baseline)** | Full support | Full support | Full support | Full support |
| **360° Photo / Video Viewer** | Full support (mouse/keyboard) | Full support (touch/gyro) | Full support (touch; gyro needs iOS motion permission) | Degrades cleanly to static gallery if memory constrained |
| **Interactive WebGL 3D (Three.js / `<model-viewer>`)** | Full support (WebGL2) | Supported on WebGL devices (budget textures `< 5 MB`) | Supported on WebGL devices | Fallback to static renders + hotspot text summary |
| **WebXR Immersive VR** | Supported with compatible PCVR / Quest browsers | Supported on select WebXR-enabled browsers | **Not supported** natively in iOS Safari | Unavailable — degrades to standard 3D orbit controls |
| **Smartphone AR** | Unavailable — shows 3D viewer fallback | Supported via `<model-viewer>` → Google Scene Viewer / WebXR (ARCore devices only) | Supported via `<model-viewer>` → Apple AR Quick Look (requires `.usdz` asset) | Unavailable — shows 3D/video fallback |

---

## 5. External Dependencies Summary

- **Required in Phase 1–3:** Node.js LTS (22), PostgreSQL + PostGIS, S3-compatible object storage + CDN, CI/CD runner (GitHub Actions), error/log monitoring.
- **Required in Phase 4:** Approved Map & Routing provider credentials (server-side token for routing; scoped public token or proxy for tiles).
- **Required in Phase 6+:** Approved backend LLM API provider + optional Redis/BullMQ if async job queues or distributed rate limits are triggered.
- **Required in Phase 7–8:** Reviewed & licensed `.glb` / `.usdz` 3D assets and equirectangular 360° media for pilot monuments.
