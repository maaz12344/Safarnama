# Data Quality, Anti-Fabrication & Seed Strategy — Safarnama

**Document Path:** `docs/architecture/data-quality.md`  
**Phase:** Phase 2 (Data Model & CMS Foundation)  
**Date:** 2026-12-29

---

## 1. Anti-Fabrication & Source Integrity Policy

Per `MASTER_PROMPT.md` §11 and Phase 2 quality requirements, Safarnama enforces strict factual honesty across seed data, CMS drafts, and public endpoints:

1. **Zero Fabricated Prices or Timings:**
   - `attractions.entry_fee_indian_inr` and `entry_fee_foreign_inr` default to `NULL` with `entry_fee_verified = false` until verified directly from an official institutional source (e.g., ASI, State Forest Department, or Trust portal).
   - `opening_schedules.opens_at` and `closes_at` remain `NULL` unless explicitly verified from a cited schedule; honest visitor advisories direct travellers to official portals rather than guessing sunrise/sunset hours.
2. **Coordinate Verification & Confidence Levels:**
   - Every destination and attraction carries a mandatory `confidence_level`:
     - `verified_official`: Directly confirmed against primary government/UNESCO/ASI records.
     - `verified_cross_checked`: Cross-checked across multiple institutional references.
     - `preliminary`: Seeded draft or coordinate centroid awaiting field/institutional signoff.
3. **Mandatory Provenance (`content_sources` & `content_source_links`):**
   - No destination can transition to `'published'` without at least one row in `content_source_links` tied to a publisher, source type, and `reliability_tier` (`official`, `institutional`, or `secondary_verified`).
4. **Media Rights & Safe URLs:**
   - Every `media_assets` entry requires a valid `media_licenses` FK (`CC-BY-SA-4.0`, `CC-BY-4.0`, `GOV-OPEN-INDIA`, or `COMMISSIONED-SAFARNAMA`), `creator_attribution`, and bilingual `alt_text_en` / `alt_text_hi`. URL validation blocks non-HTTP(S) schemes (`javascript:`, `data:`).

---

## 2. Duplicate Destination Prevention

Duplicates are prevented at three layers:
1. **Database Uniqueness:** Unique `slug` constraints on `destinations`, `attractions`, `experiences`, `festivals`, and `local_cuisines`; unique `(destination_id, locale)` on translation tables; unique `(state_id, slug)` on `districts`.
2. **Spatial Proximity Guard in CMS:** `CmsService.createDestinationDraft()` executes a PostGIS `ST_DWithin(coordinates, ST_SetSRID(ST_MakePoint($lng, $lat), 4326)::geography, 2000)` check within the target `state_id` and rejects overlapping non-archived destinations within **2 km** (`409 ConflictException`).
3. **Idempotent Seeding:** `apps/api/src/database/seed.ts` uses `ON CONFLICT ... DO UPDATE / DO NOTHING` inside a single PostgreSQL transaction so repeated `npm run db:seed` runs never duplicate rows.

---

## 3. Verified Initial Seed Strategy (`apps/api/src/database/seed.ts`)

| Dataset Layer | Coverage | Verification & Attribution Approach |
|---|---|---|
| **States & Union Territories** | All **28 States + 8 Union Territories (36 total)** | Migrated from verified `prototype-v0` reference table (`code`, `territory_type`, `region`, `en`/`hi` names & capitals, WGS84 capital centroids). |
| **Taxonomy & Licenses** | **14 Tourism Categories**, **8 Geographical Regions**, **3 Media Licenses**, **2 Editorial Role Templates** | Canonical bilingual taxonomy and standard open/commissioned license templates. |
| **Pilot Published Dossiers** | **3 Published** (`hampi` in KA, `jaipur` in RJ, `varanasi` in UP) + **4 Pilot Attractions** | Grounded in UNESCO World Heritage Centre & ASI public listings; `entry_fee_verified = false` and `opens_at = NULL` explicitly preserved to avoid unverified price/time claims. |
| **Pilot Draft Dossier** | **1 Draft** (`kaziranga` in AS + `kohora-central-range-kaziranga`) | Explicitly held in `cms_status = 'draft'` (`confidence_level = 'preliminary'`) so public discovery endpoints verify non-leakage of unpublished drafts. |

---

## 4. Bilingual Parity Rules (`en` & `hi`)

- Hindi translations are stored independently in `*_translations` tables rather than auto-concatenated or overwritten silently.
- Public read APIs indicate `translationFallback: true` whenever an `'en'` fallback is served because the `'hi'` translation has not yet reached `translation_status = 'published'`.
- Separate PostgreSQL `GIN` indexes (`english` dictionary for `en`; `simple` + `pg_trgm` trigram index for `hi`) ensure Devanagari searches work accurately without English stemming distortion.

---

## 5. Scaling Beyond Phase 2 Seed Data

1. **Batch Editorial Ingestion:** Prepare state-wise verified JSON/CSV batches citing ASI, State Tourism Boards, and Ministry of Tourism datasets, imported as `cms_status = 'draft'` via `/api/v1/cms/destinations`.
2. **Human Bilingual Review:** Language reviewers inspect Hindi copy, safety notes, and historical facts before invoking `POST /api/v1/cms/destinations/:id/transition` with a `reviewer` role handle.
3. **Ongoing Audit:** Periodic verification jobs inspect `verified_at` timestamps and mark stale advisories (e.g., seasonal park closures or ASI fee updates) back to `in_review` for refresh.
