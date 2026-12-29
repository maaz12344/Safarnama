# Provider Abstractions, Licensing & Cost Assumptions — Safarnama

**Document Path:** `docs/architecture/provider-abstractions.md`  
**Phase:** Phase 1 (Engineering Platform Baseline)  
**Date:** 2026-12-29

---

## 1. Maps & Routing Abstraction (`IMapProvider`, `IRoutingProvider`)
- **Interfaces:** `apps/api/src/providers/map-provider.interface.ts`
- **Approved Frontend Renderer:** **MapLibre GL JS** (BSD-3-Clause open-source WebGL vector renderer).
- **Tile Data Rules:**
  - **Public `tile.openstreetmap.org` servers MUST NOT be used for production traffic** per OSM Tile Usage Policy (heavy usage throttling/blocking risk).
  - **Managed Tile Candidates for Phase 4 Evaluation:**
    1. **MapTiler Cloud** (Free tier up to 100k map loads/month; paid plans scale by tile requests; supports India vector tiles + ODbL attribution).
    2. **Protomaps / Self-hosted PMTiles on Cloudflare R2** (single flat `.pmtiles` archive served via R2/CDN with zero per-tile request fees—ideal if traffic scales).
    3. **Stadia Maps** (OpenStreetMap-derived vector styles with explicit commercial tiers).
  - **Routing Separation:** `IRoutingProvider` remains independent from tile rendering so OSRM / OpenRouteService / Valhalla estimates can be swapped or cached in PostgreSQL `route_estimates` without changing map UI components.

---

## 2. Object Storage & CDN Abstraction (`IObjectStorageProvider`)
- **Interface:** `apps/api/src/providers/storage-provider.interface.ts`
- **Approved Initial Provider:** **Cloudflare R2** (S3-compatible API) + CDN caching.
- **Supported Asset Types:** `image` (`WebP`/`AVIF`), `video`, `panorama_360`, `glb_3d`, and `usdz_3d`.
- **Cost & Bandwidth Assumptions (Illustrative Planning Baseline — Verify Current Vendor Pricing Before Launch):**
  - Storage cost is modest for curated editorial assets (~$0.015/GB-month on R2 standard tiers); **zero egress fees** protect against bandwidth spikes from 3D `.glb` (2–5 MB/model) and 360° panoramas (5–15 MB/scene).
  - Enforce `Cache-Control: public, max-age=31536000, immutable` on content-hashed asset keys and strict byte-size/MIME validation on admin presigned uploads.

---

## 3. AI & AR Deferred Boundaries
- **AI (`IAiProvider`):** Interface defined in `apps/api/src/providers/ai-provider.interface.ts` with backend-only execution and source-ID citation contract. No LLM SDK or vendor contract is installed in Phase 1 (deferred to Phase 6).
- **AR & VR:** Web-first `<model-viewer>` handoff with interactive WebGL 3D fallback planned for Phases 7–8; native ARCore/ARKit apps deferred. Compatibility claims remain strictly prohibited until tested on target physical devices.
