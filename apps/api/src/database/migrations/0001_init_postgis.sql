-- Phase 1 Initial Spatial Foundation Migration
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$ BEGIN
  CREATE TYPE territory_type AS ENUM ('state', 'ut');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS countries (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  iso_code varchar(2) NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_hi text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS states (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  country_id uuid NOT NULL REFERENCES countries(id) ON DELETE RESTRICT,
  code varchar(4) NOT NULL UNIQUE,
  territory_type territory_type NOT NULL,
  region varchar(32) NOT NULL,
  name_en text NOT NULL,
  name_hi text NOT NULL,
  capital_en text NOT NULL,
  capital_hi text NOT NULL,
  centroid geography(Point, 4326) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_states_centroid_gist ON states USING GIST (centroid);
CREATE INDEX IF NOT EXISTS idx_states_region ON states (region);
