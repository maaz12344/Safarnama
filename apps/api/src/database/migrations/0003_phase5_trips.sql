-- Phase 5: Intelligent Trip Planner & Route Estimate Cache

DO $$ BEGIN CREATE TYPE travel_pace AS ENUM ('relaxed', 'balanced', 'active'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE budget_tier AS ENUM ('budget', 'midrange', 'comfort'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE transport_preference AS ENUM ('rail_road', 'flight_assisted', 'road_self'); EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE TABLE IF NOT EXISTS trips (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  share_slug varchar(32) NOT NULL UNIQUE,
  owner_token_hash varchar(128) NOT NULL,
  title text NOT NULL,
  locale locale_code NOT NULL DEFAULT 'en',
  origin_label text NOT NULL,
  origin_coordinates geography(Point, 4326) NOT NULL,
  total_days smallint NOT NULL,
  travellers_count smallint NOT NULL,
  pace travel_pace NOT NULL DEFAULT 'balanced',
  budget_tier budget_tier NOT NULL DEFAULT 'midrange',
  transport_preference transport_preference NOT NULL DEFAULT 'rail_road',
  accessibility_required boolean NOT NULL DEFAULT false,
  family_friendly boolean NOT NULL DEFAULT false,
  interests text[] NOT NULL DEFAULT ARRAY[]::text[],
  ordered_destination_slugs text[] NOT NULL DEFAULT ARRAY[]::text[],
  total_estimated_distance_km integer NOT NULL DEFAULT 0,
  warnings jsonb NOT NULL DEFAULT '[]'::jsonb,
  budget_snapshot jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trips_share_slug ON trips (share_slug);
CREATE INDEX IF NOT EXISTS idx_trips_origin_gist ON trips USING GIST (origin_coordinates);

CREATE TABLE IF NOT EXISTS trip_days (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id uuid NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  day_number smallint NOT NULL,
  focus_destination_slug varchar(120) NOT NULL,
  focus_destination_name text NOT NULL,
  summary text NOT NULL,
  total_activity_hours integer NOT NULL DEFAULT 0,
  total_transit_km integer NOT NULL DEFAULT 0,
  pace_warning text
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_trip_days_trip_day ON trip_days (trip_id, day_number);

CREATE TABLE IF NOT EXISTS trip_stops (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_day_id uuid NOT NULL REFERENCES trip_days(id) ON DELETE CASCADE,
  order_index smallint NOT NULL,
  client_stop_id varchar(120) NOT NULL,
  destination_slug varchar(120) NOT NULL,
  attraction_slug varchar(120),
  title text NOT NULL,
  category_label text NOT NULL,
  coordinates geography(Point, 4326) NOT NULL,
  estimated_visit_hours integer NOT NULL DEFAULT 2,
  transit_distance_from_prev_km integer NOT NULL DEFAULT 0,
  transit_minutes_from_prev integer NOT NULL DEFAULT 0,
  accessibility_note text,
  is_custom boolean NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_trip_stops_day_order ON trip_stops (trip_day_id, order_index);

CREATE TABLE IF NOT EXISTS trip_budget_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id uuid NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  category varchar(32) NOT NULL,
  label_en text NOT NULL,
  label_hi text NOT NULL,
  amount_inr integer NOT NULL,
  assumption text NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_trip_budget_items_trip ON trip_budget_items (trip_id);

CREATE TABLE IF NOT EXISTS route_estimates_cache (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  cache_key varchar(128) NOT NULL UNIQUE,
  origin_lat text NOT NULL,
  origin_lng text NOT NULL,
  dest_lat text NOT NULL,
  dest_lng text NOT NULL,
  mode transport_preference NOT NULL,
  distance_km integer NOT NULL,
  estimated_duration_minutes integer NOT NULL,
  provider_name varchar(64) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
