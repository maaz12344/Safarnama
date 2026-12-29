-- Phase 2: Normalized Content, Bilingual Localization, PostGIS Boundaries & Editorial CMS Migration

-- 1. Domain Enums
DO $$ BEGIN CREATE TYPE locale_code AS ENUM ('en', 'hi'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE cms_status AS ENUM ('draft', 'in_review', 'approved', 'published', 'archived'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE confidence_level AS ENUM ('verified_official', 'verified_cross_checked', 'preliminary'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE contributor_role AS ENUM ('editor', 'reviewer', 'admin'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE source_type AS ENUM ('asi', 'state_tourism', 'unesco', 'ministry_of_tourism', 'forest_dept', 'museum_archive', 'field_survey', 'other'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE source_reliability_tier AS ENUM ('official', 'institutional', 'secondary_verified'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE media_asset_type AS ENUM ('image', 'video', 'panorama_360', 'video_360', 'glb_3d', 'usdz_3d'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE media_role AS ENUM ('hero', 'gallery', 'panorama_360', 'video', 'model_3d'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE attraction_kind AS ENUM ('heritage_monument', 'natural', 'spiritual', 'wildlife_protected', 'beach_mountain_adventure', 'museum_cultural_village', 'viewpoint_poi'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE experience_kind AS ENUM ('guided_walk', 'craft_workshop', 'safari_zone', 'boat_ferry', 'cultural_performance', 'trek'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE seasonal_suitability AS ENUM ('peak', 'pleasant', 'monsoon_caution', 'extreme_weather', 'closed'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE destination_relationship_type AS ENUM ('nearby_circuit', 'thematic_pair', 'gateway_hub', 'recommended_route_next'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE stay_category AS ENUM ('heritage_circuit_area', 'govt_tourism_bungalow', 'eco_homestay_cluster', 'pilgrim_dharamshala_zone', 'urban_hub'); EXCEPTION WHEN duplicate_object THEN null; END $$;

-- 2. Extend states with optional highlights & MultiPolygon boundary
ALTER TABLE states
  ADD COLUMN IF NOT EXISTS highlights_en text,
  ADD COLUMN IF NOT EXISTS highlights_hi text,
  ADD COLUMN IF NOT EXISTS boundary geography(MultiPolygon, 4326);

CREATE INDEX IF NOT EXISTS idx_states_boundary_gist ON states USING GIST (boundary);

-- 3. Geographical Regions & Districts
CREATE TABLE IF NOT EXISTS geographical_regions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug varchar(64) NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_hi text NOT NULL,
  description_en text,
  description_hi text,
  boundary geography(MultiPolygon, 4326),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_geo_regions_boundary_gist ON geographical_regions USING GIST (boundary);

CREATE TABLE IF NOT EXISTS districts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  state_id uuid NOT NULL REFERENCES states(id) ON DELETE RESTRICT,
  region_id uuid REFERENCES geographical_regions(id) ON DELETE SET NULL,
  slug varchar(120) NOT NULL,
  lgd_code varchar(16),
  name_en text NOT NULL,
  name_hi text NOT NULL,
  centroid geography(Point, 4326) NOT NULL,
  boundary geography(MultiPolygon, 4326),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_districts_state_slug ON districts (state_id, slug);
CREATE INDEX IF NOT EXISTS idx_districts_centroid_gist ON districts USING GIST (centroid);
CREATE INDEX IF NOT EXISTS idx_districts_boundary_gist ON districts USING GIST (boundary);

-- 4. Contributors, Sources, Licenses & Media Assets
CREATE TABLE IF NOT EXISTS contributors (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  handle varchar(64) NOT NULL UNIQUE,
  display_name text NOT NULL,
  role contributor_role NOT NULL DEFAULT 'editor',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content_sources (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  publisher text NOT NULL,
  source_type source_type NOT NULL,
  url text,
  reliability_tier source_reliability_tier NOT NULL DEFAULT 'official',
  accessed_at timestamptz NOT NULL DEFAULT now(),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media_licenses (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  code varchar(64) NOT NULL UNIQUE,
  title text NOT NULL,
  attribution_template text NOT NULL,
  commercial_allowed boolean NOT NULL DEFAULT false,
  share_alike_required boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS media_assets (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  object_key text NOT NULL UNIQUE,
  cdn_url text NOT NULL,
  media_type media_asset_type NOT NULL,
  mime_type varchar(120) NOT NULL,
  width integer CHECK (width IS NULL OR width > 0),
  height integer CHECK (height IS NULL OR height > 0),
  duration_seconds integer CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  byte_size integer NOT NULL CHECK (byte_size > 0),
  creator_attribution text NOT NULL,
  license_id uuid NOT NULL REFERENCES media_licenses(id) ON DELETE RESTRICT,
  source_id uuid REFERENCES content_sources(id) ON DELETE SET NULL,
  alt_text_en text NOT NULL,
  alt_text_hi text NOT NULL,
  caption_en text,
  caption_hi text,
  cms_status cms_status NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Categories & Destinations
CREATE TABLE IF NOT EXISTS tourism_categories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug varchar(64) NOT NULL UNIQUE,
  label_en text NOT NULL,
  label_hi text NOT NULL,
  description_en text,
  description_hi text,
  sort_order smallint NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS destinations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug varchar(120) NOT NULL UNIQUE,
  state_id uuid NOT NULL REFERENCES states(id) ON DELETE RESTRICT,
  district_id uuid REFERENCES districts(id) ON DELETE SET NULL,
  region_id uuid REFERENCES geographical_regions(id) ON DELETE SET NULL,
  primary_category_id uuid NOT NULL REFERENCES tourism_categories(id) ON DELETE RESTRICT,
  coordinates geography(Point, 4326) NOT NULL,
  boundary geography(MultiPolygon, 4326),
  suggested_days_min smallint NOT NULL DEFAULT 2 CHECK (suggested_days_min >= 1),
  suggested_days_max smallint NOT NULL DEFAULT 3 CHECK (suggested_days_max >= suggested_days_min),
  elevation_meters integer,
  nearest_railway_station text,
  nearest_airport text,
  cms_status cms_status NOT NULL DEFAULT 'draft',
  confidence_level confidence_level NOT NULL DEFAULT 'preliminary',
  completeness_score smallint NOT NULL DEFAULT 0 CHECK (completeness_score BETWEEN 0 AND 100),
  author_id uuid REFERENCES contributors(id) ON DELETE SET NULL,
  reviewer_id uuid REFERENCES contributors(id) ON DELETE SET NULL,
  published_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_destinations_coords_gist ON destinations USING GIST (coordinates);
CREATE INDEX IF NOT EXISTS idx_destinations_boundary_gist ON destinations USING GIST (boundary);
CREATE INDEX IF NOT EXISTS idx_destinations_status_state ON destinations (cms_status, state_id);

CREATE TABLE IF NOT EXISTS destination_translations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  locale locale_code NOT NULL,
  name text NOT NULL,
  tagline text NOT NULL,
  overview text NOT NULL,
  history_summary text,
  getting_there text,
  local_etiquette text,
  accessibility_info text,
  safety_note text,
  seo_title text,
  seo_description text,
  seo_keywords text[],
  translation_status cms_status NOT NULL DEFAULT 'draft',
  reviewed_by_id uuid REFERENCES contributors(id) ON DELETE SET NULL,
  verified_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_destination_translations_dest_locale
  ON destination_translations (destination_id, locale);
CREATE INDEX IF NOT EXISTS idx_destination_translations_status
  ON destination_translations (locale, translation_status);
CREATE INDEX IF NOT EXISTS idx_destination_translations_fts_en
  ON destination_translations
  USING GIN (to_tsvector('english', coalesce(name, '') || ' ' || coalesce(tagline, '') || ' ' || coalesce(overview, '')))
  WHERE locale = 'en';
CREATE INDEX IF NOT EXISTS idx_destination_translations_fts_hi
  ON destination_translations
  USING GIN (to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(tagline, '') || ' ' || coalesce(overview, '')))
  WHERE locale = 'hi';
CREATE INDEX IF NOT EXISTS idx_destination_translations_name_trgm
  ON destination_translations USING GIN (name gin_trgm_ops);

CREATE TABLE IF NOT EXISTS destination_categories (
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES tourism_categories(id) ON DELETE CASCADE,
  PRIMARY KEY (destination_id, category_id)
);

CREATE TABLE IF NOT EXISTS destination_media (
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  media_asset_id uuid NOT NULL REFERENCES media_assets(id) ON DELETE CASCADE,
  role media_role NOT NULL DEFAULT 'gallery',
  sort_order smallint NOT NULL DEFAULT 0,
  PRIMARY KEY (destination_id, media_asset_id, role)
);

-- 6. Attractions & Domain Subtype Profiles
CREATE TABLE IF NOT EXISTS attractions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  slug varchar(120) NOT NULL UNIQUE,
  attraction_kind attraction_kind NOT NULL,
  coordinates geography(Point, 4326) NOT NULL,
  boundary geography(MultiPolygon, 4326),
  suggested_duration_minutes integer CHECK (suggested_duration_minutes IS NULL OR suggested_duration_minutes > 0),
  entry_fee_verified boolean NOT NULL DEFAULT false,
  entry_fee_indian_inr integer CHECK (entry_fee_indian_inr IS NULL OR entry_fee_indian_inr >= 0),
  entry_fee_foreign_inr integer CHECK (entry_fee_foreign_inr IS NULL OR entry_fee_foreign_inr >= 0),
  entry_fee_note_en text,
  entry_fee_note_hi text,
  cms_status cms_status NOT NULL DEFAULT 'draft',
  confidence_level confidence_level NOT NULL DEFAULT 'preliminary',
  author_id uuid REFERENCES contributors(id) ON DELETE SET NULL,
  reviewer_id uuid REFERENCES contributors(id) ON DELETE SET NULL,
  published_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attractions_coords_gist ON attractions USING GIST (coordinates);
CREATE INDEX IF NOT EXISTS idx_attractions_dest_status ON attractions (destination_id, cms_status);
CREATE INDEX IF NOT EXISTS idx_attractions_kind ON attractions (attraction_kind);

CREATE TABLE IF NOT EXISTS attraction_translations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  attraction_id uuid NOT NULL REFERENCES attractions(id) ON DELETE CASCADE,
  locale locale_code NOT NULL,
  name text NOT NULL,
  summary text NOT NULL,
  architectural_or_ecological_notes text,
  visitor_guidance text,
  accessibility_note text,
  dress_code_or_etiquette text,
  seo_title text,
  seo_description text,
  translation_status cms_status NOT NULL DEFAULT 'draft',
  reviewed_by_id uuid REFERENCES contributors(id) ON DELETE SET NULL,
  verified_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_attraction_translations_attr_locale
  ON attraction_translations (attraction_id, locale);
CREATE INDEX IF NOT EXISTS idx_attraction_translations_name_trgm
  ON attraction_translations USING GIN (name gin_trgm_ops);

CREATE TABLE IF NOT EXISTS attraction_heritage_profiles (
  attraction_id uuid PRIMARY KEY REFERENCES attractions(id) ON DELETE CASCADE,
  dynasty_or_period text,
  construction_era text,
  unesco_status varchar(32) NOT NULL DEFAULT 'none',
  asi_protected_code varchar(64),
  architectural_style text
);

CREATE TABLE IF NOT EXISTS attraction_nature_profiles (
  attraction_id uuid PRIMARY KEY REFERENCES attractions(id) ON DELETE CASCADE,
  landform_type varchar(64) NOT NULL,
  elevation_meters integer,
  trek_distance_km integer,
  permit_required boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS attraction_spiritual_profiles (
  attraction_id uuid PRIMARY KEY REFERENCES attractions(id) ON DELETE CASCADE,
  tradition text NOT NULL,
  primary_deity_or_figure text,
  pilgrimage_circuit text,
  photography_allowed boolean,
  non_follower_access_note text
);

CREATE TABLE IF NOT EXISTS attraction_wildlife_profiles (
  attraction_id uuid PRIMARY KEY REFERENCES attractions(id) ON DELETE CASCADE,
  designation varchar(64) NOT NULL,
  flagship_species_en text,
  flagship_species_hi text,
  safari_booking_authority text,
  monsoon_closure_note text
);

CREATE TABLE IF NOT EXISTS attraction_adventure_profiles (
  attraction_id uuid PRIMARY KEY REFERENCES attractions(id) ON DELETE CASCADE,
  activity_type varchar(64) NOT NULL,
  difficulty_grade varchar(32) NOT NULL,
  max_altitude_meters integer,
  safety_certification_required boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS attraction_cultural_profiles (
  attraction_id uuid PRIMARY KEY REFERENCES attractions(id) ON DELETE CASCADE,
  site_type varchar(64) NOT NULL,
  collection_focus_en text,
  collection_focus_hi text,
  audio_guide_languages text[]
);

CREATE TABLE IF NOT EXISTS attraction_media (
  attraction_id uuid NOT NULL REFERENCES attractions(id) ON DELETE CASCADE,
  media_asset_id uuid NOT NULL REFERENCES media_assets(id) ON DELETE CASCADE,
  role media_role NOT NULL DEFAULT 'gallery',
  sort_order smallint NOT NULL DEFAULT 0,
  PRIMARY KEY (attraction_id, media_asset_id, role)
);

-- 7. Experiences, Festivals, Cuisine, Informational Stays, Opening Schedules, Seasons & Routes
CREATE TABLE IF NOT EXISTS experiences (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  slug varchar(120) NOT NULL UNIQUE,
  experience_kind experience_kind NOT NULL,
  duration_minutes integer,
  cms_status cms_status NOT NULL DEFAULT 'draft',
  confidence_level confidence_level NOT NULL DEFAULT 'preliminary',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS experience_translations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  experience_id uuid NOT NULL REFERENCES experiences(id) ON DELETE CASCADE,
  locale locale_code NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  operator_type_note text,
  safety_guidance text,
  translation_status cms_status NOT NULL DEFAULT 'draft'
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_experience_translations_exp_locale
  ON experience_translations (experience_id, locale);

CREATE TABLE IF NOT EXISTS festivals (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  state_id uuid NOT NULL REFERENCES states(id) ON DELETE RESTRICT,
  destination_id uuid REFERENCES destinations(id) ON DELETE SET NULL,
  slug varchar(120) NOT NULL UNIQUE,
  typical_months smallint[] NOT NULL,
  lunar_or_solar_note text,
  cms_status cms_status NOT NULL DEFAULT 'draft',
  confidence_level confidence_level NOT NULL DEFAULT 'preliminary',
  published_at timestamptz
);

CREATE TABLE IF NOT EXISTS festival_translations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  festival_id uuid NOT NULL REFERENCES festivals(id) ON DELETE CASCADE,
  locale locale_code NOT NULL,
  name text NOT NULL,
  significance text NOT NULL,
  visitor_etiquette text,
  translation_status cms_status NOT NULL DEFAULT 'draft'
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_festival_translations_fest_locale
  ON festival_translations (festival_id, locale);

CREATE TABLE IF NOT EXISTS local_cuisines (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  state_id uuid NOT NULL REFERENCES states(id) ON DELETE RESTRICT,
  destination_id uuid REFERENCES destinations(id) ON DELETE SET NULL,
  slug varchar(120) NOT NULL UNIQUE,
  course_type varchar(32) NOT NULL,
  dietary_classification varchar(32) NOT NULL,
  is_gi_tagged boolean NOT NULL DEFAULT false,
  cms_status cms_status NOT NULL DEFAULT 'draft',
  published_at timestamptz
);

CREATE TABLE IF NOT EXISTS local_cuisine_translations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  cuisine_id uuid NOT NULL REFERENCES local_cuisines(id) ON DELETE CASCADE,
  locale locale_code NOT NULL,
  dish_name text NOT NULL,
  description text NOT NULL,
  key_ingredients text,
  where_commonly_found text,
  translation_status cms_status NOT NULL DEFAULT 'draft'
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_cuisine_translations_locale
  ON local_cuisine_translations (cuisine_id, locale);

CREATE TABLE IF NOT EXISTS accommodation_advisories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  slug varchar(120) NOT NULL UNIQUE,
  stay_category stay_category NOT NULL,
  coordinates geography(Point, 4326),
  typical_price_band_en text,
  typical_price_band_hi text,
  cms_status cms_status NOT NULL DEFAULT 'draft',
  published_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_accommodation_coords_gist
  ON accommodation_advisories USING GIST (coordinates);

CREATE TABLE IF NOT EXISTS accommodation_advisory_translations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  advisory_id uuid NOT NULL REFERENCES accommodation_advisories(id) ON DELETE CASCADE,
  locale locale_code NOT NULL,
  area_name text NOT NULL,
  guidance_summary text NOT NULL,
  booking_official_note text,
  translation_status cms_status NOT NULL DEFAULT 'draft'
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_accommodation_translations_locale
  ON accommodation_advisory_translations (advisory_id, locale);

CREATE TABLE IF NOT EXISTS opening_schedules (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type varchar(32) NOT NULL CHECK (entity_type IN ('attraction', 'experience')),
  entity_id uuid NOT NULL,
  season_label_en text NOT NULL,
  season_label_hi text NOT NULL,
  opens_at varchar(16),
  closes_at varchar(16),
  weekly_closed_days text[],
  visitor_guidance_en text NOT NULL,
  visitor_guidance_hi text NOT NULL,
  source_id uuid REFERENCES content_sources(id) ON DELETE SET NULL,
  verified_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_opening_schedules_entity ON opening_schedules (entity_type, entity_id);

CREATE TABLE IF NOT EXISTS seasonal_windows (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  month_start smallint NOT NULL CHECK (month_start BETWEEN 1 AND 12),
  month_end smallint NOT NULL CHECK (month_end BETWEEN 1 AND 12),
  suitability seasonal_suitability NOT NULL,
  summary_en text NOT NULL,
  summary_hi text NOT NULL,
  weather_advisory_en text,
  weather_advisory_hi text
);

CREATE TABLE IF NOT EXISTS related_destinations (
  source_destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  target_destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  relationship_type destination_relationship_type NOT NULL,
  approx_distance_km integer CHECK (approx_distance_km IS NULL OR approx_distance_km >= 0),
  typical_transit_note_en text,
  typical_transit_note_hi text,
  sort_order smallint NOT NULL DEFAULT 0,
  CHECK (source_destination_id <> target_destination_id),
  PRIMARY KEY (source_destination_id, target_destination_id, relationship_type)
);

-- 8. Source Links, Revisions & Audit Logs
CREATE TABLE IF NOT EXISTS content_source_links (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type varchar(32) NOT NULL,
  entity_id uuid NOT NULL,
  source_id uuid NOT NULL REFERENCES content_sources(id) ON DELETE RESTRICT,
  field_scope varchar(64) NOT NULL DEFAULT 'all',
  confidence_note text,
  verified_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_source_links_entity_source_scope
  ON content_source_links (entity_type, entity_id, source_id, field_scope);
CREATE INDEX IF NOT EXISTS idx_source_links_entity ON content_source_links (entity_type, entity_id);

CREATE TABLE IF NOT EXISTS content_revisions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type varchar(32) NOT NULL,
  entity_id uuid NOT NULL,
  revision_number integer NOT NULL CHECK (revision_number >= 1),
  cms_status cms_status NOT NULL,
  snapshot_json jsonb NOT NULL,
  change_summary text NOT NULL,
  created_by_id uuid REFERENCES contributors(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_content_revisions_entity_rev
  ON content_revisions (entity_type, entity_id, revision_number);

CREATE TABLE IF NOT EXISTS editorial_audit_logs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type varchar(32) NOT NULL,
  entity_id uuid NOT NULL,
  actor_id uuid REFERENCES contributors(id) ON DELETE SET NULL,
  actor_label varchar(64) NOT NULL,
  action varchar(64) NOT NULL,
  from_status cms_status,
  to_status cms_status,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_editorial_audit_entity ON editorial_audit_logs (entity_type, entity_id);
