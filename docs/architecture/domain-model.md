# Domain Model & Initial Entity-Relationship Blueprint — Safarnama

**Document Path:** `docs/architecture/domain-model.md`  
**Phase:** Phase 0 (Technical Validation)  
**Date:** 2026-12-29

---

## 1. Domain Design Principles
1. **Complete Administrative Parity:** All 28 Indian States and 8 Union Territories are modeled identically under `states` (`type: 'state' | 'ut'`), preventing popular destinations from shaping schema shortcuts.
2. **Separated Bilingual Translations:** English (`en`) and Hindi (`hi`) text live in normalized `*_translations` tables with per-locale editorial status (`draft`, `in_review`, `approved`, `published`, `archived`).
3. **First-Class Provenance & Rights:** Factual records link to `content_sources`; every binary media asset links to `media_licenses` and creator attribution.
4. **Spatial Indexing via PostGIS:** Geographic coordinates use `GEOGRAPHY(Point, 4326)` with `GIST` indexes for accurate spherical distance and proximity queries across India.
5. **Identifier & Integrity Strategy:** All primary keys use UUIDs (`uuid` v7/v4); soft-archival (`archived_at`) preserves audit history on published content.

---

## 2. Entity-Relationship Overview (Mermaid)

```mermaid
erDiagram
    STATES ||--o{ DISTRICTS : contains
    DISTRICTS ||--o{ CITIES : contains
    STATES ||--o{ DESTINATIONS : hosts
    DESTINATIONS ||--o{ DESTINATION_TRANSLATIONS : localized_in
    DESTINATIONS ||--o{ ATTRACTIONS : includes
    ATTRACTIONS ||--o{ ATTRACTION_TRANSLATIONS : localized_in
    DESTINATIONS }o--o{ TOURISM_CATEGORIES : classified_by
    DESTINATIONS ||--o{ CONTENT_SOURCE_LINKS : cited_by
    CONTENT_SOURCES ||--o{ CONTENT_SOURCE_LINKS : backs
    DESTINATIONS ||--o{ MEDIA_ASSETS : illustrated_by
    MEDIA_LICENSES ||--o{ MEDIA_ASSETS : governs

    TRIPS ||--o{ TRIP_DAYS : structured_into
    TRIP_DAYS ||--o{ TRIP_ACTIVITIES : schedules
    TRIP_DAYS }o--|| DESTINATIONS : focuses_on
    TRIPS ||--o| BUDGET_ESTIMATES : models
    BUDGET_ESTIMATES ||--o{ BUDGET_ITEMS : breaks_down

    DESTINATIONS ||--o{ VIRTUAL_EXPERIENCES : offers
    VIRTUAL_EXPERIENCES ||--o{ VIRTUAL_SCENES : contains
    VIRTUAL_SCENES ||--o{ SCENE_HOTSPOTS : annotates
    ATTRACTIONS ||--o{ AR_EXPERIENCES : reconstructs
    AR_EXPERIENCES ||--o{ AR_ASSETS : uses
    AR_EXPERIENCES ||--o{ AR_LOCATION_ANCHORS : anchors_to
```

---

## 3. Core Domain Entity Groups

### A. Identity & Access Control (RBAC)
| Entity | Purpose & Key Attributes |
|---|---|
| `users` | `id (UUID)`, `email (unique)`, `password_hash` / OAuth subject, `is_active`, `created_at` |
| `roles` | `id`, `slug` (`viewer`, `editor`, `reviewer`, `admin`) |
| `permissions` | `id`, `resource`, `action` (`create`, `review`, `publish`, `archive`) |
| `user_roles` | Join table mapping `user_id` ↔ `role_id` |
| `user_preferences` | `user_id`, `preferred_locale ('en' \| 'hi')`, `reduced_motion_pref` |

### B. Geography, Destinations & Bilingual Content
| Entity | Purpose & Key Attributes |
|---|---|
| `countries` | `id`, `iso_code ('IN')`, `name_en`, `name_hi` |
| `states` | `id`, `country_id`, `code (2-char)`, `type ('state' \| 'ut')`, `region`, `name_en`, `name_hi`, `capital_en`, `capital_hi`, `centroid (GEOGRAPHY(Point, 4326))` |
| `districts` | `id`, `state_id`, `name_en`, `name_hi`, `centroid` |
| `cities` | `id`, `district_id`, `name_en`, `name_hi`, `coordinates` |
| `destinations` | `id`, `slug (unique)`, `state_id`, `district_id`, `coordinates (GEOGRAPHY(Point, 4326))`, `suggested_days`, `best_season_code`, `status`, `completeness_score` |
| `destination_translations` | `id`, `destination_id`, `locale ('en' \| 'hi')`, `name`, `tagline`, `overview`, `getting_there`, `accessibility_info`, `safety_note`, `translation_status`, `reviewed_by`, `verified_at` |
| `tourism_categories` | `id`, `slug` (14 baseline themes), `label_en`, `label_hi` |
| `destination_categories` | Join table (`destination_id`, `category_id`) |
| `attractions` | `id`, `destination_id`, `slug`, `coordinates (GEOGRAPHY(Point, 4326))`, `suggested_hours`, `status` |
| `attraction_translations` | `id`, `attraction_id`, `locale`, `name`, `summary`, `era_or_type`, `accessibility_note` |
| `attraction_hours` | `id`, `attraction_id`, `season_note`, `opening_time`, `closing_time`, `closed_days`, `source_id` |

### C. Knowledge, Culture & Culinary Context
| Entity | Purpose & Key Attributes |
|---|---|
| `historical_periods` | `id`, `name_en`, `name_hi`, `start_year_label`, `end_year_label` |
| `historical_stories` | `id`, `destination_id`, `period_id`, `locale`, `title`, `narrative`, `is_verified` |
| `cultural_guides` & `festivals` | `id`, `destination_id` / `state_id`, `locale`, `title`, `month_window`, `etiquette_notes` |
| `local_dishes` & `food_guides` | `id`, `destination_id`, `locale`, `dish_name`, `dietary_tags`, `description` |

### D. Content Governance, Sources & Media Rights
| Entity | Purpose & Key Attributes |
|---|---|
| `content_sources` | `id`, `title`, `publisher` (e.g., ASI, State Tourism, UNESCO), `url`, `accessed_at`, `notes` |
| `content_source_links` | Polymorphic/typed links (`entity_type`, `entity_id`, `source_id`) |
| `content_reviews` & `audit_logs` | `id`, `entity_type`, `entity_id`, `actor_user_id`, `from_status`, `to_status`, `reason`, `created_at` |
| `media_licenses` | `id`, `code` (`CC-BY-SA-4.0`, `Gov-Open`, `Commissioned`), `attribution_template`, `commercial_allowed` |
| `media_assets` | `id`, `object_key`, `cdn_url`, `media_type` (`image`, `panorama_360`, `video_360`, `glb_3d`, `usdz_3d`), `width`, `height`, `byte_size`, `creator`, `license_id`, `alt_text_en`, `alt_text_hi` |

### E. Trip Planning & INR Budget Estimation (Non-Booking)
| Entity | Purpose & Key Attributes |
|---|---|
| `trips` | `id`, `owner_user_id (nullable for local/guest export)`, `title`, `travellers_count`, `travel_tier ('budget' \| 'midrange' \| 'comfort')`, `currency ('INR')` |
| `trip_days` | `id`, `trip_id`, `day_number`, `destination_id`, `notes` |
| `trip_activities` | `id`, `trip_day_id`, `attraction_id (nullable)`, `custom_title`, `sort_order`, `duration_hours` |
| `budget_estimates` & `budget_items` | `id`, `trip_id`, `category` (`stay`, `transport`, `food`, `attractions`, `contingency`), `amount_inr`, `assumptions_text`, `benchmark_updated_at` |
| `route_estimates` | Cached provider-normalized `origin_id`, `destination_id`, `distance_km`, `estimated_minutes`, `provider_name`, `is_live_traffic: false` |

### F. Virtual Exploration & Smartphone AR (Phases 7–8)
| Entity | Purpose & Key Attributes |
|---|---|
| `virtual_experiences` | `id`, `destination_id`, `experience_type ('panorama_360' \| 'video_360' \| 'interactive_3d' \| 'webxr_vr')`, `fallback_media_id`, `status` |
| `virtual_scenes` | `id`, `experience_id`, `asset_id`, `initial_camera_json`, `title_en`, `title_hi` |
| `scene_hotspots` | `id`, `scene_id`, `x`, `y`, `z`, `label_en`, `label_hi`, `detail_en`, `detail_hi` |
| `ar_experiences` | `id`, `attraction_id`, `is_reconstruction (boolean)`, `evidence_vs_interpretive_note`, `status` |
| `ar_assets` | `id`, `ar_experience_id`, `glb_media_id`, `usdz_media_id`, `scale_meters` |
| `ar_location_anchors` | `id`, `ar_experience_id`, `coordinates`, `anchor_type ('surface' \| 'geospatial_tested')`, `site_validated_at` |
| `device_compatibility_rules` | `id`, `experience_id`, `os`, `browser`, `min_version`, `ar_mode`, `fallback_mode` |

---

## 4. Indexing & Spatial Query Strategy
- **Spatial Indexes:** `CREATE INDEX idx_destinations_coords ON destinations USING GIST (coordinates);` and `idx_attractions_coords` for sub-50ms `ST_DWithin` nearby queries.
- **Full-Text & Bilingual Search:** Separate `tsvector` GIN indexes for English (`english` config) and Hindi/Devanagari (`simple` + `pg_trgm` trigram index for partial Devanagari matching without incorrect English stemming).
- **Public Query Safety:** Composite indexes on `(status, state_id)` and `(destination_id, locale, translation_status)` ensure public reads never leak `draft` or `archived` entries.
