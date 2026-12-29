# Repository Structure & Prototype Migration Audit — Safarnama

**Document Path:** `docs/architecture/repository-structure.md`  
**Phase:** Phase 1 (Repository Foundation & Engineering Platform)  
**Date:** 2026-12-29

---

## 1. Current Monorepo Structure

```text
safarnama/
├── apps/
│   ├── web/                          # Next.js 15 App Router + TypeScript + Tailwind CSS v4
│   │   ├── public/images/            # Preserved generated destination photography assets
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── [locale]/         # Bilingual /en and /hi route trees + loading/error/not-found
│   │   │   │   ├── layout.tsx        # Root HTML, fonts & metadata
│   │   │   │   ├── page.tsx          # Default locale redirect (/en)
│   │   │   │   └── globals.css       # Tailwind v4 & archival warm-paper tokens
│   │   │   ├── components/
│   │   │   │   ├── layout/           # SiteHeader (3-zone Top Bar Contract) & SiteFooter
│   │   │   │   ├── status/           # ApiReadinessPanel calling live /api/v1/health endpoints
│   │   │   │   └── ui/               # Button, Card, Container, Loading/Error/Empty/NotFound states
│   │   │   └── lib/                  # Zod env validation, API client factories, shell i18n
│   │   ├── .env.example
│   │   ├── next.config.ts
│   │   └── package.json
│   │
│   └── api/                          # NestJS 11 + Fastify 5 Modular Monolith API
│       ├── src/
│       │   ├── common/               # Structured JSON logger, exception filter, response interceptor
│       │   ├── config/               # Zod backend environment validation
│       │   ├── database/             # Drizzle ORM + PostGIS pool, schema, SQL migrations, spatial spike
│       │   ├── health/               # Versioned /api/v1/health & /api/v1/health/ready + integration tests
│       │   ├── providers/            # IMapProvider, IRoutingProvider, IObjectStorageProvider, IAiProvider
│       │   ├── app.factory.ts        # Fastify adapter, correlation IDs, CORS, URI versioning, OpenAPI
│       │   ├── app.module.ts
│       │   └── main.ts
│       ├── .env.example
│       └── package.json
│
├── packages/
│   ├── shared-types/                 # Shared TypeScript DTOs, Locale, Health, ApiResponse & formatters
│   ├── validation/                   # Shared Zod schemas & unit tests
│   └── api-client/                   # Typed fetch client for /api/v1 endpoints
│
├── infrastructure/
│   └── database/init/                # Docker PostgreSQL PostGIS/pg_trgm initialization SQL
│
├── docs/
│   ├── architecture/                 # ADRs, domain model, system overview, spike & provider docs
│   └── research/                     # Benchmark research & Phase 0 validation
│
├── scripts/dev.mjs                   # Unified dev launcher (API :4000 + Web :3000)
├── docker-compose.yml                # PostgreSQL 16 + PostGIS 3.4 container definition
├── .github/workflows/ci.yml          # Lint, format check, typecheck, test & build CI
├── .env.example
├── eslint.config.mjs
├── tsconfig.base.json
├── vitest.config.ts
└── package.json
```

---

## 2. Vite/React Prototype Migration Disposition

Before converting the workspace into the Phase 1 monorepo, the full initial Vite/React prototype was committed to Git history (`tag: prototype-v0`, commit `ad50514`) so every original component and dataset remains recoverable at any time.

| Original Prototype Artifact | Disposition | Target Location / Rationale |
|---|---|---|
| `src/types/tourism.ts` | **Migrated & Extended** | Core types (`Locale`, `GeoPoint`, `BilingualText`) moved into `packages/shared-types/src/index.ts`; remaining Phase 2–5 entity types documented in `docs/architecture/domain-model.md`. |
| `src/utils/formatters.ts` | **Migrated / Retained** | `formatInr` and `haversineKm` migrated to `packages/shared-types/src/index.ts`. Sample trip factory retained in `prototype-v0` for Phase 5. |
| `src/assets/images/*.jpg` (5 generated editorial photos) | **Retained** | Copied into `apps/web/public/images/` for Phase 3 destination pages. |
| `src/data/statesAndUTs.ts` | **Retained in Git for Phase 2** | 28 States + 8 UTs reference dataset to be ported into PostgreSQL seed script in Phase 2. |
| `src/data/destinations.ts` & `heritageScenes.ts` | **Retained in Git for Phase 2/7** | Curated pilot destination dossiers & 3D study parameters to be ported into PostgreSQL CMS seeders in Phase 2/7. |
| `src/index.css` & `Header.tsx` aesthetic tokens | **Migrated** | Archival warm-paper palette, `Cormorant Garamond` + `Plus Jakarta Sans` + `Noto Sans Devanagari` + `IBM Plex Mono`, and 3-zone Top Bar Contract adopted in `apps/web`. |
| `src/components/DiscoveryView.tsx`, `DestinationDetailView.tsx`, `StatesAtlasView.tsx`, `TripPlannerView.tsx`, `Virtual3DView.tsx` | **Deferred to Phases 3–7 (`prototype-v0`)** | Preserved in Git (`git show prototype-v0:...`) and intentionally excluded from Phase 1 Next.js runtime so Phase 2–7 modules are built on verified API/DB contracts rather than hardcoded client arrays. |
| `index.html`, `vite.config.ts`, `src/main.tsx`, `src/App.tsx` | **Retired** | Replaced by Next.js App Router (`apps/web/src/app/`). |
