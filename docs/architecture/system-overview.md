# System Architecture Overview — Safarnama

**Document Path:** `docs/architecture/system-overview.md`  
**Phase:** Phase 0 (Technical Validation)  
**Target Pattern:** Modular Monolith (Next.js App Router Web + NestJS Fastify API + PostgreSQL/PostGIS)

---

## 1. Architectural Validation Summary

The proposed technology baseline in `MASTER_PROMPT.md` §6 and `README.md` §6–7 is **technically sound and proportionate** for an editorial, geospatial, and progressively immersive tourism platform—provided each layer is introduced strictly in its designated phase and without premature microservices splitting.

| Component | Validation Verdict | Architectural Rationale |
|---|---|---|
| **Next.js App Router (TypeScript)** | **Approved (Phase 1)** | Solves the SSR/SEO gap observed on `incredibleindia.gov.in` and `artsandculture.google.com` (`H1=[]`), enables `/en/...` and `/hi/...` locale routing, and keeps heavy 3D/map views dynamically imported. |
| **NestJS + Fastify (TypeScript)** | **Approved (Phase 1)** | Enforces strict domain boundaries (`geography`, `destinations`, `trips`, `budgets`, `admin`), OpenAPI documentation, server-side RBAC, and validation without coupling business logic to Next.js. |
| **PostgreSQL + PostGIS** | **Approved (Phase 1–2)** | Ideal canonical store for relational bilingual translations, editorial audit logs, and spatial `ST_DWithin` / `ST_Distance` proximity queries across all 36 States/UTs. |
| **CMS & Editorial Workflow** | **Approved (Phase 2)** | Custom domain-tailored NestJS Admin API + Next.js `/admin` UI is preferable to adopting a separate generic headless CMS, avoiding data duplication across PostGIS and bilingual tables. |
| **Redis & BullMQ** | **Conditional (Phase 4/6/7 only)** | **Do not deploy in Phase 1.** Introduce only when measured API caching, map/AI rate limiting, or asynchronous 3D/media optimization jobs require it. |
| **S3-Compatible Object Storage + CDN** | **Approved (Phase 2/3)** | Essential to keep binary photos, 360° equirectangular media, and `.glb` 3D assets out of PostgreSQL and serve responsive assets over Indian mobile networks. |
| **Map Provider Abstraction** | **Approved (Phase 4)** | Isolates `IMapProvider` and `IRoutingProvider` interfaces so tile/routing vendors (Mapbox, MapLibre/OSM, Google Maps) can be swapped without rewriting domain logic. |
| **AI Retrieval Architecture** | **Approved for Phase 6** | Backend-only LLM gateway grounded strictly in `published` PostgreSQL destination records, with schema-validated structured outputs and explicit uncertainty handling. |
| **WebXR, 3D & Smartphone AR** | **Approved with Strict Fallbacks (Phase 7–8)** | Three.js / React Three Fiber handles cross-device WebGL 3D; `<model-viewer>` handles device-dependent AR handoff; WebXR is gated behind `navigator.xr` capability checks. |

---

## 2. High-Level System Context & Container Diagram

```text
+-----------------------------------------------------------------------------------+
|                                  USER DEVICES                                     |
|   Desktop Browsers  |  Mobile Browsers (4G/Android/iOS)  |  Headsets / AR Mobile  |
+-----------------------------------------+-----------------------------------------+
                                          | HTTPS
                                          v
+-----------------------------------------------------------------------------------+
|                            CDN & EDGE CACHE (Cloudflare / CloudFront)             |
|   Static Assets, Optimized Images (WebP/AVIF), 360° Media, GLB/USDZ 3D Models     |
+-------------------+---------------------------------------------+-----------------+
                    | Page Requests / SSR                         | Media Fetches
                    v                                             v
+-------------------------------------------+      +--------------------------------+
|       NEXT.JS WEB APP (apps/web)          |      |  S3-COMPATIBLE OBJECT STORAGE  |
|  - App Router: /[locale]/... (en, hi)     |      |  - Verified & licensed media   |
|  - SSR Destination & State Pages (SEO)    |      |  - 360 panoramas & GLB assets  |
|  - Trip Planner & Budget Estimator UI     |      +--------------------------------+
|  - Dynamic Map, 3D (R3F), AR (<model-viewer>)                   ^
|  - Editorial Admin Console (/admin)       |                     | Signed Uploads
+-------------------+-----------------------+                     |
                    | REST JSON (/api/v1/*)                       |
                    v                                             |
+-----------------------------------------------------------------+-----------------+
|                     NESTJS MODULAR MONOLITH API (apps/api, Fastify)               |
|                                                                                   |
|  +-----------------------+  +-----------------------+  +-----------------------+  |
|  | Discovery & Content   |  | Planning & Spatial    |  | Governance & Adapters |  |
|  | - geography           |  | - maps (IMapProvider) |  | - auth & users (RBAC) |  |
|  | - destinations        |  | - trips               |  | - admin & audit_logs  |  |
|  | - attractions         |  | - budgets             |  | - content-sources     |  |
|  | - history / culture   |  |                       |  | - media               |  |
|  | - food                |  |                       |  |                       |  |
|  +-----------------------+  +-----------------------+  +-----------------------+  |
|                                                                                   |
|  [Phase 6–8 Extension Modules — behind feature flags & provider adapters]         |
|  | - ai (Grounded Retrieval)  | - virtual-experiences  | - ar-experiences      |  |
+-------------------+---------------------------------------------+-----------------+
                    | SQL + PostGIS                               | External HTTPS
                    v                                             v
+-------------------------------------------+      +--------------------------------+
|     POSTGRESQL + POSTGIS (Primary DB)     |      |   EXTERNAL PROVIDER ADAPTERS   |
|  - 28 States / 8 UTs & Coordinates        |      |  - Map / Routing Tiles API     |
|  - Bilingual Translations (en / hi)       |      |  - LLM API (Phase 6, backend)  |
|  - Sources, Licenses & Audit Logs         |      +--------------------------------+
|  - Trips, Days, Activities, Budgets       |
+-------------------------------------------+
        ^
        | (Introduced ONLY when justified in Phase 4/6/7)
+-------------------------------------------+
|   REDIS + BULLMQ (Cache, Rate Limit, Jobs)|
+-------------------------------------------+
```

---

## 3. Domain Boundaries & Backend Module Map

All backend business rules reside in `apps/api/src/` as independent NestJS modules communicating via typed service interfaces—**not** HTTP calls between microservices.

| Module | Primary Responsibility | Key Boundary Rules |
|---|---|---|
| `geography` | Canonical hierarchy: Country → 28 States & 8 UTs → Districts → Cities | Administrative names & coordinates are read-only for public routes; updated only via verified seeds/admin. |
| `destinations` | Destination profiles, seasons, tags, bilingual translation resolution | Public endpoints return **only** `status = 'published'` records. |
| `attractions` | Points of interest, hours notes, accessibility flags, proximity links | Coordinates validated via PostGIS `Point(4326)`. |
| `history`, `culture`, `food` | Structured thematic guides, festivals, customs, regional cuisine | Separated from core destination metadata for modular page composition. |
| `content-sources` | Authoritative citations (ASI, State Tourism, UNESCO), review dates | Every published factual claim or reconstruction links to a source record. |
| `media` | Image, 360° media, and 3D asset metadata, licenses, attribution, presigned URLs | Rejects uploads without license & creator metadata; stores URLs, never raw binaries in DB. |
| `maps` | `IMapProvider` & `IRoutingProvider` adapters, coordinate clustering, cached estimates | Normalizes external vendor DTOs; distinguishes estimates from live traffic. |
| `trips` & `budgets` | Multi-day itineraries, activity ordering, INR budget calculation engine | Pure deterministic calculation rules with explicit assumptions; **zero** booking/payment interfaces. |
| `admin` & `auth` | RBAC (`editor`, `reviewer`, `admin`), editorial workflow transitions, audit logging | Server-side guard enforcement; all material changes write immutable `audit_logs`. |
| `ai` (Phase 6) | Retrieval pipeline over published DB records + structured prompt/response validation | Never mutates published CMS data or auto-saves user itineraries without confirmation. |
| `virtual-experiences` (Phase 7) | 360° panorama, 360° video, WebGL 3D, and optional WebXR scene metadata | Enforces explicit `experience_type` enum so panoramas are never mislabeled as VR. |
| `ar-experiences` (Phase 8) | Validated pilot site AR assets, location anchors, device capability matrix | Separates AR asset provenance from attraction prose; always pairs with non-AR fallback. |

---

## 4. Data Flow: Editorial Publishing & Bilingual Request Lifecycle

```text
[Editor] --> (1) Draft EN + HI content + attach ASI source + media license
                  |
                  v  POST /api/v1/admin/destinations (RBAC: editor)
           [PostgreSQL: status = 'draft']
                  |
                  v  Reviewer verifies facts, Hindi translation & licenses
           [PostgreSQL: status = 'published' + audit_log entry]
                  |
                  v  Public user visits /hi/destinations/hampi
           [Next.js SSR] ---> GET /api/v1/destinations/hampi?locale=hi
                                   |
                                   v  Returns HI fields if reviewed/published;
                                      else explicit translationPending flag
```

---

## 5. Bridge Plan from Current Repository Prototype

The repository currently contains a runnable **Vite + React 19 + TypeScript** discovery/planning/3D prototype (`src/`) created to satisfy AI Studio runtime booting requirements during import. When Phase 1 is approved:
1. Initialize the `pnpm` workspace (`apps/web`, `apps/api`, `packages/shared-types`, `packages/validation`, `packages/api-client`) or keep root npm compatibility as required by target hosting.
2. Port `src/types/tourism.ts`, `src/data/statesAndUTs.ts`, `src/data/destinations.ts`, `src/data/heritageScenes.ts`, and `src/utils/formatters.ts` into `packages/shared-types` and `apps/api` database seeders.
3. Port the UI components (`DiscoveryView`, `DestinationDetailView`, `StatesAtlasView`, `TripPlannerView`, `Virtual3DView`) into `apps/web` Next.js App Router pages under `app/[locale]/...`, preserving the archival editorial design tokens defined in `docs/research/website-benchmark.md` §E.
