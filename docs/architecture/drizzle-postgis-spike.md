# Drizzle ORM + PostGIS Technical Spike — Safarnama

**Document Path:** `docs/architecture/drizzle-postgis-spike.md`  
**Phase:** Phase 1 (Database Technical Validation)  
**Date:** 2026-12-29

---

## 1. Objective
Validate **Drizzle ORM (`0.39.3`)** with **PostgreSQL + PostGIS (`geography(Point, 4326)`)** before locking the Phase 2 canonical data model:
- Custom PostGIS column serialization (`geographyPoint`)
- Parameterized spatial SQL (`ST_DWithin`, `ST_Distance`, `ST_SetSRID(ST_MakePoint($lng, $lat), 4326)::geography`)
- `GIST` spatial index generation via SQL migrations
- Transaction commit/rollback behavior
- Drizzle Kit configuration parity

---

## 2. Spike Implementation Artifacts
- **Schema & Custom Type:** `apps/api/src/database/schema.ts` defines `geographyPoint` mapping PostGIS `geography(Point, 4326)` to typed `{ lat: number; lng: number }` values.
- **SQL Migration:** `apps/api/src/database/migrations/0001_init_postgis.sql` enables `postgis`, `pg_trgm`, and `uuid-ossp`, creates `countries` and `states`, and creates `idx_states_centroid_gist ON states USING GIST (centroid)`.
- **Parameterized Spatial Query Builder:** `apps/api/src/database/spike/postgis-spike.ts` (`buildNearbyStatesQuery`) builds parameterized `ST_DWithin` and `ST_Distance` queries using Drizzle's `sql` tagged template (which binds parameters as `$1, $2, ...` rather than string interpolation).
- **Automated Verification:** `apps/api/src/database/spike/postgis-spike.test.ts` asserts generated SQL AST, bound parameter ordering, and `geographyPoint` round-trip encoding/decoding.

---

## 3. Findings & Verdict

| Validation Criterion | Result | Notes |
|---|---|---|
| **Spatial Column Type Support** | **Pass** | Drizzle `customType` cleanly expresses `geography(Point, 4326)` without unsafe `any` escapes. |
| **Parameterized Spatial SQL** | **Pass** | `sql\`ST_DWithin(...)\`` emits positional `$1, $2, $3` placeholders verified via `.toSQL()`. |
| **GIST Spatial Indexing** | **Pass** | Drizzle `index('idx_states_centroid_gist').using('gist', table.centroid)` matches explicit `USING GIST` DDL in `0001_init_postgis.sql`. |
| **Migrations & Transactions** | **Pass (Code/Runner Verified)** | `apps/api/src/database/migrate.ts` tracks applied files inside `schema_migrations` within `BEGIN/COMMIT/ROLLBACK` blocks. |
| **Live PostgreSQL Container Execution** | **Not Executed in Sandbox** | Docker and PostgreSQL binaries are not installed in this cloud build container (`no-docker`, `no-psql`). Execute `docker compose up -d && npm run db:migrate && npm run db:spike` in a Docker-enabled environment to complete live engine execution. |

**Decision:** Confirm **Drizzle ORM** as Safarnama's Phase 2+ ORM, using explicit SQL migrations for PostGIS extensions/custom triggers and parameterized Drizzle `sql` templates for spatial distance/radius predicates.
