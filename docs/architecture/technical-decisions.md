# Technical Architecture Decisions (ADRs) — Safarnama

**Document Path:** `docs/architecture/technical-decisions.md`  
**Phase:** Phase 0 (Technical Validation)  
**Date:** 2026-12-29

---

## ADR-001: Modular Monolith (Next.js App Router + NestJS Fastify)
- **Status:** Proposed for Phase 1 approval
- **Context:** Safarnama covers geography, destination discovery, trip planning, CMS workflows, and future AI/3D/AR extensions across English and Hindi. Splitting into microservices prematurely introduces network serialization overhead, distributed transactions, and CI complexity without proven traffic bottlenecks.
- **Decision:** Build `apps/web` using **Next.js App Router (TypeScript)** and `apps/api` as a **NestJS + Fastify modular monolith**.
- **Consequences:**
  - *Positive:* Clear boundary between rendering/SEO (`apps/web`) and business rules/RBAC (`apps/api`); Fastify adapter yields high HTTP throughput; SSR guarantees immediate `<h1>` and metadata for search engines and screen readers (avoiding the empty-shell issue observed on `incredibleindia.gov.in`).
  - *Negative:* Two Node.js runtime processes to deploy (`web` and `api`), mitigated via shared `packages/shared-types` and `packages/validation`.
  - *Exit Trigger for Microservices:* Only extract heavy background media/3D transcoding or AI retrieval workers if CPU/memory profiling shows queue starvation affecting API latency.

---

## ADR-002: PostgreSQL + PostGIS as Primary Data Store (Drizzle vs. Prisma Evaluation)
- **Status:** Proposed (ORM spike scheduled at Phase 1 start)
- **Context:** Spatial proximity queries (`nearby attractions within X km`, bounding-box map clustering across 36 states/UTs) require geospatial indexing alongside relational bilingual translations and editorial audit tables.
- **Decision:** Standardize on **PostgreSQL 16+ with PostGIS**. Conduct a focused 1-day Phase 1 spike comparing **Drizzle ORM** vs. **Prisma ORM** for PostGIS `GEOGRAPHY(Point, 4326)` queries.
- **Trade-Off Analysis:**
  - *Drizzle ORM:* Native TypeScript SQL builder, small serverless/Node footprint, straightforward integration with `ST_DWithin` / `ST_Distance` and `pgvector`, explicit SQL migrations.
  - *Prisma ORM:* Strong schema modeling DX and migration CLI, but PostGIS `geography` columns require `Unsupported("geography")` and `$queryRaw` escapes.
- **Recommendation:** Prefer **Drizzle ORM** if spatial SQL and bilingual joins dominate; keep spatial queries encapsulated behind repository methods regardless of choice.

---

## ADR-003: Structured Bilingual Architecture (`en` & `hi`)
- **Status:** Approved Baseline
- **Context:** Benchmark inspection confirmed `incredibleindia.gov.in/hi` returned 404 and many portals lack Hindi heritage parity. Concatenated strings or unreviewed auto-translations compromise cultural accuracy and Devanagari readability.
- **Decision:**
  1. Route public pages under locale prefixes (`/en/...` and `/hi/...`) with `hreflang` alternates.
  2. Store English and Hindi fields in structured translation tables (`destination_translations`, `attraction_translations`) keyed by `(entity_id, locale)`.
  3. Require explicit editorial `status` per locale so an incomplete Hindi translation displays a clear `translationUnavailable` notice rather than silently mixing English/Hindi or publishing unreviewed machine translation.
  4. Bundle Devanagari-capable fonts (`Noto Sans Devanagari`) with `line-height >= 1.65` and `Intl.NumberFormat('en-IN' | 'hi-IN')`.

---

## ADR-004: Integrated Editorial CMS & Content Governance
- **Status:** Proposed for Phase 2
- **Context:** Adopting a separate third-party headless CMS (Strapi/Sanity/Contentful) duplicates geographical hierarchies, coordinates, and PostGIS spatial indexes, and risks vendor lock-in for bilingual review workflows.
- **Decision:** Build a lean, domain-specific editorial CMS module (`admin`, `content-sources`, `media`) inside NestJS + Next.js `/admin`, enforcing a 5-state lifecycle: `draft` → `in_review` → `approved` → `published` → `archived`, backed by `audit_logs` and mandatory `content_sources` citations.
- **Trade-Off:** Requires building custom admin forms in Phase 2, but guarantees atomic transactions across PostGIS coordinates, bilingual rows, and source verification metadata.

---

## ADR-005: Conditional Redis & BullMQ Adoption
- **Status:** Deferred until justified (Phase 4/6/7)
- **Context:** `MASTER_PROMPT.md` §1 rule 12 prohibits unnecessary infrastructure. In Phase 1–3, PostgreSQL handles read workloads with standard HTTP/CDN `Cache-Control` headers.
- **Decision:** Omit Redis and BullMQ in Phase 1–2. Introduce **Redis** only when distributed rate limiting (Phase 4/6 AI & routing APIs) or hot spatial cache invalidation is needed; introduce **BullMQ** only if long-running tasks (3D `.glb` optimization, panorama tiling, or batch indexing) exceed synchronous request timeouts.

---

## ADR-006: S3-Compatible Object Storage + CDN for Media & 3D Assets
- **Status:** Proposed (Provider choice pending Phase 0 decision)
- **Context:** Storing images, 360° equirectangular panoramas, or `.glb`/`.usdz` models in PostgreSQL bloats backups and degrades API latency. High-bandwidth 3D/360° files can generate steep cloud egress charges.
- **Decision:** Store all media binaries in **S3-compatible object storage** (prefer **Cloudflare R2** for zero egress fees, or AWS S3 + CloudFront) behind a CDN, while storing only object keys, dimensions, `mime_type`, creator, and license metadata in PostgreSQL `media_assets`.
- **Upload Security:** Use server-issued presigned upload URLs restricted to admin roles with strict MIME/byte-size validation.

---

## ADR-007: Map & Routing Provider Abstraction
- **Status:** Proposed for Phase 4
- **Context:** Map tile pricing, Indian boundary/administrative rendering compliance, and routing quotas vary across Mapbox, MapLibre/OpenStreetMap, and Google Maps.
- **Decision:** Wrap all geocoding, map markers, and route-distance estimates behind `IMapProvider` and `IRoutingProvider` interfaces in `apps/api/src/maps/` and a lightweight map wrapper component in `apps/web`.
- **Compliance Rule:** Never store raw vendor payloads directly in domain tables; normalize into Safarnama DTOs, display required provider attribution, cache route estimates, and explicitly distinguish estimated travel times from live traffic.

---

## ADR-008: Retrieval-Grounded, Backend-Only AI Architecture (Phase 6)
- **Status:** Deferred to Phase 6
- **Context:** Unconstrained LLM travel chatbots fabricate opening hours, entry fees, and historical dates—violating `MASTER_PROMPT.md` §11.
- **Decision:**
  1. All LLM calls run exclusively inside `apps/api/src/ai/`—never from browser clients.
  2. Queries execute a retrieval step over `published` destination/attraction records (keyword + optional `pgvector` embeddings if evaluated) and pass only verified snippets as context.
  3. Responses use strict JSON schema validation with source IDs; unsupported queries return explicit uncertainty messages.
  4. Rate limits, per-user/IP quotas, and prompt-PII scrubbing are mandatory before launch.

---

## ADR-009: Phased Feasibility for 3D, WebXR & Smartphone AR (Phases 7–8)
- **Status:** Validated via Live Technical Reference Inspection (`modelviewer.dev`, MDN WebXR, Three.js)
- **Context:** Browser AR/VR hardware support is fragmented: iOS Safari lacks native `WebXR Device API` `immersive-ar` support and relies on Quick Look (`.usdz`), while older Indian Android devices struggle with multi-megabyte textures.
- **Decision:**
  1. **Strict Experience Classification:** Database and UI must distinguish `panorama_360`, `video_360`, `interactive_3d`, and `webxr_vr`—never mislabeling a 360° image as VR.
  2. **Phase 7 (Virtual Exploration):** Use Three.js / React Three Fiber for progressive WebGL 3D scenes and equirectangular 360° viewers with touch/mouse/keyboard controls and `WebXR` gated behind `navigator.xr.isSessionSupported('immersive-vr')`.
  3. **Phase 8 (Smartphone AR):** Use `<model-viewer>` for `.glb` + `.usdz` device AR handoff (`Scene Viewer` on Android, `Quick Look` on iOS) with mandatory interactive 3D/video fallback and contextual camera permission prompts. Defer native ARCore/ARKit apps until pilot site demand is proven.
  4. **Universal Text Accessibility:** Every 3D/AR experience must expose complete historical and architectural text independently of WebGL or camera access.
