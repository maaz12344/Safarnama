# Safarnama Content Model, Spatial Schema & API Contracts

**Document Path:** `docs/architecture/content-model.md`  
**Phase:** Phase 2 (Data Model & CMS Foundation)  
**Date:** 2026-12-29

---

## 1. Entity-Relationship Diagram (PostgreSQL + PostGIS)

```mermaid
erDiagram
    COUNTRIES ||--o{ STATES : contains
    GEOGRAPHICAL_REGIONS ||--o{ DISTRICTS : groups
    GEOGRAPHICAL_REGIONS ||--o{ DESTINATIONS : spans
    STATES ||--o{ DISTRICTS : contains
    STATES ||--o{ DESTINATIONS : hosts
    STATES ||--o{ FESTIVALS : celebrates
    STATES ||--o{ LOCAL_CUISINES : originates
    DISTRICTS ||--o{ DESTINATIONS : locates

    TOURISM_CATEGORIES ||--o{ DESTINATIONS : primary_category
    DESTINATIONS }o--o{ TOURISM_CATEGORIES : classified_by
    DESTINATIONS ||--o{ DESTINATION_TRANSLATIONS : localized_in
    DESTINATIONS ||--o{ DESTINATION_MEDIA : links
    DESTINATIONS ||--o{ SEASONAL_WINDOWS : advises
    DESTINATIONS ||--o{ RELATED_DESTINATIONS : connects
    DESTINATIONS ||--o{ EXPERIENCES : offers
    DESTINATIONS ||--o{ ACCOMMODATION_ADVISORIES : informs
    DESTINATIONS ||--o{ ATTRACTIONS : contains

    ATTRACTIONS ||--o{ ATTRACTION_TRANSLATIONS : localized_in
    ATTRACTIONS ||--o| ATTRACTION_HERITAGE_PROFILES : heritage_ext
    ATTRACTIONS ||--o| ATTRACTION_NATURE_PROFILES : nature_ext
    ATTRACTIONS ||--o| ATTRACTION_SPIRITUAL_PROFILES : spiritual_ext
    ATTRACTIONS ||--o| ATTRACTION_WILDLIFE_PROFILES : wildlife_ext
    ATTRACTIONS ||--o| ATTRACTION_ADVENTURE_PROFILES : adventure_ext
    ATTRACTIONS ||--o| ATTRACTION_CULTURAL_PROFILES : cultural_ext
    ATTRACTIONS ||--o{ ATTRACTION_MEDIA : links

    MEDIA_LICENSES ||--o{ MEDIA_ASSETS : governs
    CONTENT_SOURCES ||--o{ MEDIA_ASSETS : backs
    CONTENT_SOURCES ||--o{ CONTENT_SOURCE_LINKS : attributes
    CONTENT_SOURCES ||--o{ OPENING_SCHEDULES : verifies

    CONTRIBUTORS ||--o{ DESTINATIONS : authors_reviews
    CONTRIBUTORS ||--o{ CONTENT_REVISIONS : snapshots
    CONTRIBUTORS ||--o{ EDITORIAL_AUDIT_LOGS : logs
```

---

## 2. Schema Organization & Normalization Strategy

Implemented in `apps/api/src/database/schema.ts` and `apps/api/src/database/migrations/0002_phase2_content_cms.sql` reusing the approved Phase 1 Drizzle ORM + raw SQL PostGIS foundation:

1. **Administrative & Physiographic Hierarchy:**
   - `countries` → `states` (all **28 Indian States + 8 Union Territories**) → `districts` → `geographical_regions` (8 natural tourism regions).
   - Both point centroids (`geography(Point, 4326)`) and optional `MultiPolygon` boundaries (`geography(MultiPolygon, 4326)`) are stored with `GIST` indexes.
2. **Bilingual Core (`en` & `hi`):**
   - `destination_translations`, `attraction_translations`, `experience_translations`, `festival_translations`, `local_cuisine_translations`, and `accommodation_advisory_translations` keep English and Hindi text separated by `(entity_id, locale)` unique keys with independent `translation_status`, `reviewed_by_id`, `verified_at`, and `seo_*` metadata.
3. **Normalized Attraction Subtype Extensions:**
   - Core spatial & governance fields reside in `attractions`, while specialized domain properties live in 1:1 subtype tables (`attraction_heritage_profiles`, `attraction_nature_profiles`, `attraction_spiritual_profiles`, `attraction_wildlife_profiles`, `attraction_adventure_profiles`, `attraction_cultural_profiles`)—preventing sparse columns while preserving clean SQL joins.
4. **Informational Planning Only (Non-Booking):**
   - `accommodation_advisories` provides zone/category guidance (e.g., govt bungalows, eco-homestay clusters, heritage stay precincts) without reservation, inventory, or payment tables.
   - `opening_schedules`, `seasonal_windows`, and `related_destinations` support multi-day itinerary guidance and route recommendations.

---

## 3. Spatial, Full-Text & Bilingual Indexes

| Index | Table / Columns | Method | Purpose |
|---|---|---|---|
| `idx_destinations_coords_gist` | `destinations (coordinates)` | `GIST` | Sub-50ms `ST_DWithin` nearby queries & `ST_Intersects` map bbox clustering |
| `idx_attractions_coords_gist` | `attractions (coordinates)` | `GIST` | Proximity POI search around any coordinate |
| `idx_states_boundary_gist` / `idx_geo_regions_boundary_gist` / `idx_districts_boundary_gist` | `boundary` (`geography(MultiPolygon, 4326)`) | `GIST` | Spatial containment (`ST_Contains`) checks |
| `idx_destination_translations_fts_en` | `to_tsvector('english', name \|\| tagline \|\| overview)` | `GIN` (partial `locale='en'`) | English morphological full-text search |
| `idx_destination_translations_fts_hi` | `to_tsvector('simple', name \|\| tagline \|\| overview)` | `GIN` (partial `locale='hi'`) | Hindi tokenization without erroneous English stemming |
| `idx_destination_translations_name_trgm` / `idx_attraction_translations_name_trgm` | `name` (`gin_trgm_ops`) | `GIN` (`pg_trgm`) | Partial/fuzzy Devanagari & Latin spelling search |
| `idx_destinations_status_state` | `destinations (cms_status, state_id)` | `B-Tree` | Ensures public reads strictly filter `cms_status = 'published'` |

---

## 4. Editorial CMS Workflow & Governance

```text
  [draft] ──▶ [in_review] ──▶ [approved] ──▶ [published] ──▶ [archived]
     ▲             │              │               │               │
     └─────────────┴──────────────┴───────────────┘               │
     ▲                                                            │
     └──────────────────── (re-verify via draft) ─────────────────┘
```

- **State Machine Enforcement:** `ALLOWED_CMS_TRANSITIONS` (`packages/validation`) blocks direct `draft -> published` and `archived -> published` shortcuts.
- **Separation of Duties:** Only contributors with `'reviewer'` or `'admin'` roles can transition records to `'approved'` or `'published'`.
- **Mandatory Attribution Gate:** Publishing fails with `400 Bad Request` unless at least one `content_source_links` citation and an English baseline translation exist.
- **Immutable Audit Trail:** Every draft creation, edit, and workflow transition writes a numbered JSON snapshot to `content_revisions` and an append-only row to `editorial_audit_logs`.

---

## 5. Phase 2 Versioned API Contracts (`/api/v1`)

All endpoints emit `{ success: true, data, meta: { requestId, timestamp, version: "v1" } }` or normalized `{ success: false, error }` envelopes. Full OpenAPI schemas are served at `/api/docs`.

### Public Read Endpoints (`cms_status = 'published'` only)
| Method & Path | Query / Params | Purpose |
|---|---|---|
| `GET /api/v1/states` | `type`, `region`, `q`, `page`, `limit` | Paginated list of all 28 States + 8 UTs with published destination counts |
| `GET /api/v1/states/:code` | `code` (2-char) | State/UT dossier + districts |
| `GET /api/v1/regions` | — | List 8 physiographic regions |
| `GET /api/v1/categories` | — | List 14 bilingual tourism categories |
| `GET /api/v1/destinations` | `locale`, `stateCode`, `category`, `region`, `q`, `minLat/minLng/maxLat/maxLng`, `page`, `limit` | Filtered bilingual destination discovery with PostGIS bounding-box & FTS |
| `GET /api/v1/destinations/nearby` | `lat`, `lng`, `radiusKm`, `limit`, `locale`, `excludeSlug` | PostGIS `ST_DWithin` + `ST_Distance` nearby destinations |
| `GET /api/v1/destinations/:slug` | `locale` | Full published destination dossier, media licenses, seasons, related routes, sources |
| `GET /api/v1/attractions` | `locale`, `destinationSlug`, `stateCode`, `kind`, `q`, `lat`, `lng`, `radiusKm`, `page`, `limit` | Attractions catalog with optional PostGIS radius filter |
| `GET /api/v1/attractions/:slug` | `locale` | Published attraction detail + opening guidance |

### Protected Editorial CMS Endpoints (`Authorization: Bearer <CMS_API_TOKEN>`)
| Method & Path | Purpose |
|---|---|
| `GET /api/v1/cms/destinations` | List destinations across all workflow states (`draft`, `in_review`, `approved`, `published`, `archived`) |
| `POST /api/v1/cms/destinations` | Create draft destination + bilingual translations + revision `#1` + duplicate spatial check |
| `PATCH /api/v1/cms/destinations/:id` | Update destination/translations and append next `content_revisions` snapshot |
| `POST /api/v1/cms/destinations/:id/transition` | Enforce role, attribution, and state-machine workflow transitions |
| `GET /api/v1/cms/destinations/:id/revisions` | Inspect immutable revision snapshots and `editorial_audit_logs` |
| `GET / POST /api/v1/cms/sources` | Manage `content_sources` institutional attributions |
| `GET / POST /api/v1/cms/media` | Register CDN `media_assets` with licenses, creator attribution, and bilingual alt text |
