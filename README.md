# Safarnama — India Tourism Discovery, Travel Planning, AR & VR Platform

A bilingual (English and Hindi) tourism discovery and travel-planning platform covering all 28 Indian states and 8 union territories.

> **Product scope:** Information, discovery, and trip planning only. Booking, reservation, and payment transactions are excluded from the MVP.

---

## Project Status

- **Phase 0 (Product Discovery, Benchmark & Technical Validation):** Completed (`docs/research/website-benchmark.md`, `docs/research/phase-0-validation.md`, `docs/architecture/*`).
- **Phase 1 (Repository Foundation & Engineering Platform):** Completed (`apps/web`, `apps/api`, `packages/*`, PostGIS schema, CI).
- **Phase 2 (Data Model & Editorial CMS Foundation):** Completed (`0002_phase2_content_cms.sql`, 28 States + 8 UTs seeded, Draft -> Review -> Published -> Archived editorial workflow, pilot bilingual dossiers).
- **Phase 3 (Public Website & Destination Discovery):** Completed (`/[locale]`, `/[locale]/destinations`, `/[locale]/destinations/[slug]`, `/[locale]/states`, search autocomplete, SEO/JSON-LD, sitemap & robots).
- **Phase 4 (Interactive Maps & Location Discovery):** Completed (`/[locale]/map`, `IMapProvider` + `IRoutingProvider`, MapLibre GL JS clustering & attraction layers, privacy-first geolocation, `docs/architecture/map-provider-evaluation.md`).
- **Phase 5 (Intelligent Trip Planner):** Completed (`/[locale]/planner`, geographic nearest-neighbor + 2-opt sequencing, pace & altitude warnings, itemized INR budget estimator, `localStorage` + JSON export/import, SHA-256 owner-token save/share endpoints, `docs/architecture/trip-planner-architecture.md`).
- **Phase 6 (Safarnama AI Travel Assistant):** Completed (`/[locale]/assistant`, modular `RagRetrieverService` over published dossiers + `SafetyGuardService` PII/injection/rate guards + `GeminiAiProvider` SSE streaming via `@google/genai`, evaluation suite in `apps/api/src/ai/ai-assistant.spec.ts`, `docs/architecture/ai-assistant-architecture.md`).
- **Phase 7 (Virtual Explorer & WebXR Readiness):** Completed (`/[locale]/virtual`, equirectangular 360° photography, procedural Three.js heritage monuments, bilingual audio guide & ambient soundscape, honest 360° video & WebXR VR probes).
- **Phase 8 (Heritage AR & Interpretive Reconstructions):** Completed (`/[locale]/ar`, extant vs. hypothetical architectural layer separation, exploded cutaway slider, experimental camera tabletop overlay, `.glb` export via `GLTFExporter`, `docs/architecture/virtual-ar-compatibility.md`).

---

## Repository Structure

```text
safarnama/
├── apps/
│   ├── web/                    # Next.js App Router frontend (port 3000)
│   └── api/                    # NestJS + Fastify modular monolith API (port 4000)
├── packages/
│   ├── shared-types/           # Shared TypeScript contracts, haversine & INR formatters
│   ├── validation/             # Shared Zod schemas
│   └── api-client/             # Typed HTTP client for /api/v1
├── infrastructure/
│   └── database/init/          # PostGIS / pg_trgm Docker init SQL
├── docs/
│   ├── architecture/           # System overview, ADRs, AI, Virtual/AR & planner architecture
│   └── research/               # Website benchmark & Phase 0 validation
├── scripts/dev.mjs             # Starts API (4000) and Web (3000) together
├── docker-compose.yml          # PostgreSQL 16 + PostGIS 3.4
└── .github/workflows/ci.yml    # CI verification workflow
```

See `docs/architecture/repository-structure.md` for details and prototype migration mapping.

---

## Local Development Setup

### Prerequisites
- Node.js 22+ and npm 10+ (or pnpm 9+)
- Docker Desktop / Docker Engine with Compose (for local PostgreSQL + PostGIS; in non-production development when Postgres is offline, `DevReferenceStore` serves the verified bilingual pilot dataset automatically)

### 1. Install Dependencies & Build Shared Packages
```bash
npm install
npm run build --workspace=packages/shared-types
npm run build --workspace=packages/validation
npm run build --workspace=packages/api-client
```

### 2. Configure Environment Variables
```bash
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env
```
Do not commit `.env` files or real credentials. All variables are validated at startup with Zod (`apps/api/src/config/env.ts`, `apps/web/src/lib/env.ts`).

### 3. Start PostgreSQL + PostGIS, Apply Migrations & Seed Data
```bash
docker compose up -d
npm run db:migrate
npm run db:seed
npm run db:spike
```

### 4. Start Frontend & Backend
```bash
npm run dev
```
- **Discovery Home (EN / HI):** `http://localhost:3000/en` and `http://localhost:3000/hi`
- **Destinations Directory & Dossiers:** `http://localhost:3000/en/destinations` and `http://localhost:3000/en/destinations/hampi`
- **All 28 States & 8 UTs:** `http://localhost:3000/en/states`
- **Interactive Map Explorer:** `http://localhost:3000/en/map`
- **Intelligent Trip Planner:** `http://localhost:3000/en/planner`
- **Safarnama AI Travel Guide:** `http://localhost:3000/en/assistant`
- **Virtual 360° & 3D Explorer:** `http://localhost:3000/en/virtual`
- **Heritage AR Reconstruction Studio:** `http://localhost:3000/en/ar`
- **API Liveness & Readiness:** `http://localhost:4000/api/v1/health` and `http://localhost:4000/api/v1/health/ready`
- **Assistant & Virtual API:** `POST /api/v1/assistant/retrieve`, `POST /api/v1/assistant/chat/stream`, `GET /api/v1/virtual/scenes`, `GET /api/v1/virtual/ar-reconstructions`
- **OpenAPI / Swagger Docs:** `http://localhost:4000/api/docs`

---

## Implemented Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Run NestJS API (`:4000`) and Next.js Web (`:3000`) together |
| `npm run dev:web` | Run Next.js frontend only |
| `npm run dev:api` | Run NestJS Fastify API only |
| `npm run build` | Build all packages, NestJS API, and Next.js production bundle |
| `npm run lint` | Run ESLint across the monorepo |
| `npm run typecheck` | Run TypeScript checks across all packages and apps |
| `npm test` | Run Vitest unit and Fastify integration tests |
| `npm run format:check` | Check Prettier formatting |
| `npm run db:migrate` | Apply SQL migrations in `apps/api/src/database/migrations` |
| `npm run db:spike` | Run the Drizzle + PostGIS spatial validation spike |
| `npm run db:generate` | Generate Drizzle migrations from `schema.ts` |

---

## Environment Variables Reference

| Variable | Scope | Default / Purpose |
|---|---|---|
| `NODE_ENV` | API | `development` \| `test` \| `production` |
| `API_PORT` | API | `4000` |
| `CORS_ORIGIN` | API | Allowed frontend origin (`http://localhost:3000`) |
| `LOG_LEVEL` | API | `debug` \| `info` \| `warn` \| `error` |
| `DATABASE_URL` | API | PostgreSQL + PostGIS connection string |
| `MAP_PROVIDER` | API | `maplibre-osm` (behind `IMapProvider`) |
| `STORAGE_PROVIDER` | API | `r2` (behind `IObjectStorageProvider`) |
| `NEXT_PUBLIC_APP_NAME` | Web | Public brand label (`Safarnama`) |
| `NEXT_PUBLIC_API_BASE_URL` | Web | Browser API path (`/api/v1`) |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | Web | `en` \| `hi` |
| `INTERNAL_API_URL` | Web Server | Internal proxy target (`http://127.0.0.1:4000`) |
