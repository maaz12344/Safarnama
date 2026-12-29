# Phase 0: Product Discovery, Technical Validation & Requirements — Safarnama

**Document Path:** `docs/research/phase-0-validation.md`  
**Phase:** Phase 0 (Product Discovery, Requirements & Technical Validation)  
**Date:** 2026-12-29  
**Product Scope:** Information, destination discovery, trip planning, and phased immersive exploration for all 28 Indian States and 8 Union Territories in English and Hindi. Bookings, reservations, and payment transactions are explicitly out of scope.

---

## 1. Website Benchmark Verification & Audit

A review of `docs/research/website-benchmark.md` (inspected 2026-12-29) confirms the following verified findings and strict `Not Verified` boundaries:

### Verified Observations
- **Live HTTP 200 responses verified:** `japan.travel/en/`, `japan.travel/en/destinations/`, `japan.travel/en/destinations/kansai/kyoto/`, `myswitzerland.com/en-in/`, `myswitzerland.com/en-in/destinations/`, `incredibleindia.gov.in/`, `incredibleindia.gov.in/en/destinations`, `incredibleindia.gov.in/en/rajasthan/jaipur`, `artsandculture.google.com/`, `artsandculture.google.com/project/wonders-of-india`, `virtualtourism.in/`, `asi.nic.in/`, `modelviewer.dev/`, `threejs.org/docs/`, and `developer.mozilla.org/en-US/docs/Web/API/WebXR_Device_API`.
- **Structural gaps verified:**
  - `incredibleindia.gov.in/hi` returned **HTTP 404 Not Found**, confirming uneven Hindi parity on the national tourism portal.
  - `incredibleindia.gov.in/en/rajasthan/jaipur`, `artsandculture.google.com`, and `asi.nic.in` rendered empty `<h1>` (`H1=[]`) in initial HTML responses.
  - Skip-to-content accessibility links (`skip_link`) were absent in the top 15 KB of initial HTML across the tourism portals inspected (present on MDN's WebXR reference).
  - `virtualtourism.in` and `asi.nic.in` lacked discovery search inputs in their homepage HTML shells.

### Respected `Not Verified` Boundaries
The following items were blocked or unobservable in a non-browser HTTP/search environment and are **not** claimed as inspected:
- `newzealand.com/int/` returned **HTTP 403 Forbidden** (supplemented only by indexed public search snippets).
- `myswitzerland.com/en-in/destinations/zermatt/` returned **HTTP 406 Not Acceptable**.
- `virtualtourism.in/destinations` returned **HTTP 403 Forbidden**.
- Visual design execution, 390px / 768px / 1440px mobile/desktop layout rendering, animation frame rates, and live Core Web Vitals across all seven tourism sites remain **Not Verified**.

---

## 2. Current Repository Audit

### Existing Artifacts Inspected
- **Constitution & Research:**
  - `MASTER_PROMPT.md` — Phased product constitution (Phases 0–9) specifying Next.js App Router + NestJS (Fastify) + PostgreSQL/PostGIS + S3/CDN + optional Redis/BullMQ/AI/AR/VR.
  - `README.md` — Project overview, target monorepo layout (`apps/web`, `apps/api`, `packages/*`), environment specification, and open Phase 0 decisions.
  - `docs/research/WEBSITE_BENCHMARK.md` — Benchmark research mandate.
  - `docs/research/website-benchmark.md` — Completed benchmark deliverable (2026-12-29).
- **Bootstrapped Client Prototype (`package.json` & `src/`):**
  - **Runtime / Build:** Vite `6.1.0`, React `19.0.0`, TypeScript `~5.7.2`, Tailwind CSS `4.0.6`, Three.js `0.172.0`, Lucide Icons `0.475.0`.
  - **Implemented Client Modules:**
    - `src/types/tourism.ts` — Core bilingual domain types.
    - `src/data/statesAndUTs.ts` — Seeded reference list of all 28 States, 8 Union Territories, and 14 tourism categories in English and Hindi.
    - `src/data/destinations.ts` — 7 curated pilot destinations (Hampi, Jaipur, Alappuzha, Leh & Ladakh, Varanasi & Sarnath, Kaziranga & Majuli, Konark & Raghurajpur, Khajuraho & Panna — 8 entries total) with generated editorial photos for 5 sites.
    - `src/data/heritageScenes.ts` & `src/components/Virtual3DView.tsx` — Client-side Three.js procedural architectural geometry studies (Hampi Stone Chariot, Konark Sun Chariot, Samrat Yantra).
    - `src/components/DiscoveryView.tsx`, `DestinationDetailView.tsx`, `StatesAtlasView.tsx`, `TripPlannerView.tsx`, `Header.tsx` — Client-only SPA views using `localStorage` persistence for trip plans and locale selection.

### Implementation Gap Against Target Production Architecture
| Layer | Target (`MASTER_PROMPT.md`) | Current Repository State | Status |
|---|---|---|---|
| **Frontend** | Next.js App Router (`/en`, `/hi`), SSR/SEO, `model-viewer`, Map provider | Vite React SPA prototype (`src/`) | Prototype only |
| **Backend API** | NestJS + Fastify REST API (`/api/v1`), OpenAPI, Zod/class-validator | None (`apps/api` does not exist) | Not started |
| **Database** | PostgreSQL + PostGIS + Prisma/Drizzle migrations & seeds | Static TypeScript arrays + `localStorage` | Not started |
| **CMS & RBAC** | Admin CRUD, `draft/in_review/approved/published/archived`, audit logs | None | Not started |
| **Infra & CI** | pnpm workspace, Docker Compose, `.env` validation, GitHub Actions CI | Single `package.json`, no Docker/CI | Not started |
| **Maps / AI / AR** | Provider-abstracted Maps, grounded backend AI, validated AR/WebXR | SVG coordinate graticule + procedural Three.js | Prototype only |

---

## 3. Target User Personas & Core Journeys

### Persona 1: Aarav & Meera — Domestic Family Travellers (Pune, India)
- **Context:** Planning a 5-day winter heritage trip with parents and a child; primarily uses an Android mid-range phone on 4G mobile data.
- **Goals:** Check best season, accessibility (wheelchairs/ramps/stairs at monuments), realistic INR family budget, and kid-friendly attractions.
- **Core Journey:** Open Hindi or English portal → filter by `Family-Friendly` & `Heritage` → read destination accessibility and "Getting There" notes → build a 5-day itinerary for 4 travellers → inspect estimated INR total without commercial booking pressure.

### Persona 2: Kavita — Heritage, History & Culture Explorer (Jaipur / Delhi)
- **Context:** Deeply interested in architecture, ASI-verified facts, festivals, and regional crafts beyond mainstream tourist spots.
- **Goals:** Read verified historical periods, architectural details, and source citations; preview selected monuments in 3D before visiting.
- **Core Journey:** Search by historical era or craft theme → open destination monograph → review ASI/UNESCO citations and local festival calendar → launch interactive WebGL 3D study with architectural hotspots.

### Persona 3: Elena — International Researcher / First-Time Visitor (London)
- **Context:** Researching a multi-region 2-week trip to India; unfamiliar with state geography, rail hubs, and regional cuisine differences.
- **Goals:** Understand how destinations connect geographically, estimate distances, learn cultural etiquette, and identify safe transport norms.
- **Core Journey:** Explore States & UTs map → compare regions (e.g., Karnataka vs. Ladakh vs. Assam) → check distances and seasonal compatibility → read safety guidance and food context → export/save planned route.

### Persona 4: Rohan — Solo Backpacker & Nature Traveller (Bengaluru)
- **Context:** Travelling on a tight INR budget to Northeast India and Himachal/Ladakh; needs offline-resilient, fast-loading practical data.
- **Goals:** Discover lesser-known rural/eco destinations, estimate budget-tier daily costs, and verify permit/season advisories.
- **Core Journey:** Filter by `Eco-Tourism` or `Northeast` → check monsoon/road closure notes → assemble a multi-stop itinerary in `Budget` tier → review contingency allowance.

### Persona 5: Priya — Accessibility-First / Remote Virtual Explorer
- **Context:** Elderly traveller or remote learner with limited physical mobility or older device hardware who wants to explore heritage sites digitally.
- **Goals:** Experience monuments through screen-reader-friendly narrative, clear 360°/3D viewers with pause/keyboard controls, and accurate ground-accessibility facts before committing to physical travel.
- **Core Journey:** Use keyboard navigation and high-contrast text → read full architectural annotations without needing WebGL/camera → inspect step-free availability at each attraction.

---

## 4. MVP vs. Future Capabilities Scope

| Capability Area | Phase 1–5 MVP (Core Launch Scope) | Future Phases (Phase 6–8) | Explicitly Out of Scope |
|---|---|---|---|
| **Geography & Taxonomy** | All 28 States + 8 UTs seeded; 14 tourism categories; curated pilot destinations with equal schema | Full district-level expansion across all 36 territories | Unverified crowd-scraped listings |
| **Localization** | Structured English (`en`) and Hindi (`hi`) routes (`/en/...`, `/hi/...`), explicit untranslated indicator | Additional Indian regional languages (post-Hindi validation) | Unreviewed machine-translated cultural history |
| **CMS & Governance** | Admin RBAC, editorial workflow (`draft` → `published`), source attribution, license metadata, audit log | Public editorial contributor portal (if approved) | Unmoderated user reviews without policy approval |
| **Discovery & Maps** | SSR/SEO pages, faceted search, interactive map via provider adapter, nearby spatial queries (PostGIS), distance estimates | Live transit/traffic layer (only if licensed provider added) | Proprietary map artwork cloning |
| **Trip Planning & Budget** | Day-wise itinerary builder, activity ordering, INR budget estimator with transparent assumptions | Optional account cloud-sync & shareable trip links (pending Phase 0 decision) | Hotel/flight/train/ticket bookings & payment gateways |
| **AI Assistance** | *Deferred to Phase 6* | Retrieval-grounded assistant & draft itinerary suggestions (backend-only) | Unconstrained LLM facts or auto-publishing |
| **Virtual 3D / VR** | *Deferred to Phase 7* (prototype WebGL 3D study validated in Phase 0) | 360° photo/video panoramas, optimized glTF 3D scenes, optional WebXR headset mode | Labeling 360° images as navigable VR |
| **Smartphone AR** | *Deferred to Phase 8* | Pilot monument `model-viewer` AR handoff + validated site reconstructions with 3D/video fallback | Claiming universal AR alignment across untested devices |

---

## 5. Functional & Non-Functional Requirements

### Functional Requirements (FR)
- **FR-01 (Complete Administrative Coverage):** Store and serve canonical records for all 28 Indian States and 8 Union Territories, districts, and cities in English and Hindi.
- **FR-02 (Multi-Category Discovery & Search):** Filter destinations by State/UT, region, 14+ tourism categories, season, and keyword search across English and Devanagari Hindi text.
- **FR-03 (Destination & Attraction Monographs):** Serve structured profiles containing overview, history, culture/festivals, cuisine, getting there, accessibility, safety guidance, indicative INR budget ranges, coordinates, and source citations.
- **FR-04 (Editorial Workflow & Provenance):** Support content states (`draft`, `in_review`, `approved`, `published`, `archived`), blocking public API access to unpublished records and logging material admin edits.
- **FR-05 (Bilingual Routing & Fallback):** Expose locale-aware routes (`/en/...`, `/hi/...`) preserving page context on language switch and signaling explicitly if a Hindi translation is pending.
- **FR-06 (Geospatial Exploration & Nearby Discovery):** Query nearby attractions/destinations using PostGIS spatial indexes and render map markers with clustering via a provider adapter.
- **FR-07 (Day-Wise Trip Planner):** Allow users to create, edit, reorder, and delete days and activities with estimated visit durations.
- **FR-08 (INR Budget Estimator):** Calculate itemized indicative trip totals (Accommodation, Local Transport, Food, Attractions, Contingency) in INR with visible assumptions and non-quote disclaimers.
- **FR-09 (Media Rights & Attribution):** Store creator, license, source URL, and attribution string for every image, 360° panorama, and 3D asset.
- **FR-10 (Phased AI & Immersive Extensibility):** Isolate AI (Phase 6), Virtual 3D/360° (Phase 7), and AR (Phase 8) behind modular service boundaries and capability detection.

### Non-Functional Requirements (NFR)
- **NFR-01 (Accessibility — WCAG 2.2 AA):** Semantic headings (`<h1>` present on initial SSR HTML), skip-to-content links, keyboard navigation, `focus-visible` states, $\ge 4.5:1$ text contrast, `prefers-reduced-motion` support, and full text alternatives for maps/3D/AR.
- **NFR-02 (Low-Bandwidth & Mobile Performance):** Fast First Contentful Paint on 4G Indian mobile connections; responsive images (`AVIF`/`WebP` via CDN), route-level code splitting, and lazy loading for heavy 3D/map bundles.
- **NFR-03 (Devanagari Typography & Formatting):** Proper line-height (`>= 1.6`), glyph rendering, and `Intl.NumberFormat('en-IN' | 'hi-IN')` currency/date formatting.
- **NFR-04 (Security):** Server-side RBAC on admin routes, strict input validation (Zod/class-validator), no secrets in `NEXT_PUBLIC_*` variables, rate limiting on search/auth/AI endpoints, and parameterized DB queries.
- **NFR-05 (Privacy):** Browser geolocation requested only on explicit user click with clear explanation and manual entry fallback; no persistent precise location history retention.
- **NFR-06 (Maintainability & Testability):** Modular monolith with OpenAPI documentation, unit/integration/E2E test coverage, and zero booking/payment code paths.
- **NFR-07 (Reliability & Graceful Degradation):** Map, routing, AI, or WebGL failures must never crash destination detail or trip-planning pages.

---

## 6. Unresolved Product Decisions (Options & Trade-Offs)

| Decision Area | Option A | Option B | Option C | Recommended Default for Approval |
|---|---|---|---|---|
| **1. Trip Persistence & User Accounts** | **Anonymous Local-First (`localStorage`) + Exportable JSON/Link** at launch; add accounts later | **Optional User Accounts** (email/OAuth) from Phase 1 for cross-device trip sync | **Mandatory Login** before planning | **Option A** for Phase 1–5 MVP (zero PII liability, fast onboarding), with schema ready for Option B |
| **2. Map & Routing Provider** | **MapLibre GL JS + OpenStreetMap / Self-hosted Vector Tiles** | **Mapbox GL JS + Mapbox Directions** | **Google Maps Platform** | **Option A or B behind `IMapProvider` adapter**; evaluate Mapbox vs. OSM/MapTiler India tile accuracy & quota limits before Phase 4 |
| **3. PostgreSQL ORM** | **Drizzle ORM** (SQL-first, lightweight, clean PostGIS raw SQL interop) | **Prisma ORM** (strong schema DX, requires `Unsupported("geography")` + raw SQL for PostGIS) | — | **Option A (Drizzle)** if spatial PostGIS queries are central; confirm via a 1-day Phase 1 spike |
| **4. Media Storage & CDN** | **Cloudflare R2 + Cloudflare CDN** (zero egress fees—critical for 3D GLB & 360° media) | **AWS S3 + CloudFront** (mature IAM/ecosystem, metered egress) | — | **Option A (Cloudflare R2)** to control 3D/media bandwidth egress costs |
| **5. AI Provider (Phase 6)** | **Backend Gemini API (`@google/genai`)** with strict retrieval grounding | **OpenAI / Vertex AI** behind `IAiProvider` adapter | — | **Defer contract until Phase 6**; design `IAiProvider` interface with strict token budgets and citation enforcement |
| **6. AR Strategy (Phase 8)** | **Web-first (`<model-viewer>` Scene Viewer / Quick Look + 3D fallback)** | **WebXR `immersive-ar`** (Android Chrome only; unsupported on iOS Safari) | **Native ARCore/ARKit App** | **Option A** for web release; defer native ARCore/ARKit until validated pilot site ROI |
| **7. Public Reviews / UGC** | **Editorial-Only Content** at launch | **Moderated Public Reviews** | — | **Option A** for MVP to protect content integrity and avoid moderation overhead |
