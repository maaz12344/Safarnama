import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import type { GeoPoint } from '@safarnama/shared-types';

/**
 * Custom Drizzle column type mapping PostGIS GEOGRAPHY(Point, 4326)
 * to typed { lat, lng } GeoPoint records via parameterized WKT/GeoJSON bindings.
 */
export const geographyPoint = customType<{
  data: GeoPoint;
  driverData: string;
}>({
  dataType() {
    return 'geography(Point, 4326)';
  },
  toDriver(value: GeoPoint): string {
    return `SRID=4326;POINT(${value.lng} ${value.lat})`;
  },
  fromDriver(value: string): GeoPoint {
    if (value.startsWith('{')) {
      const parsed = JSON.parse(value) as { coordinates: [number, number] };
      return { lng: parsed.coordinates[0], lat: parsed.coordinates[1] };
    }
    const match = /POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i.exec(value);
    if (!match || !match[1] || !match[2]) {
      throw new Error(`Invalid PostGIS point representation: ${value}`);
    }
    return {
      lng: Number(match[1]),
      lat: Number(match[2]),
    };
  },
});

/**
 * Custom Drizzle column type for optional GeoJSON / WKT MultiPolygon administrative boundaries.
 */
export const geographyMultiPolygon = customType<{
  data: string;
  driverData: string;
}>({
  dataType() {
    return 'geography(MultiPolygon, 4326)';
  },
});

export const territoryTypeEnum = pgEnum('territory_type', ['state', 'ut']);
export const localeEnum = pgEnum('locale_code', ['en', 'hi']);
export const cmsStatusEnum = pgEnum('cms_status', [
  'draft',
  'in_review',
  'approved',
  'published',
  'archived',
]);
export const confidenceLevelEnum = pgEnum('confidence_level', [
  'verified_official',
  'verified_cross_checked',
  'preliminary',
]);
export const contributorRoleEnum = pgEnum('contributor_role', ['editor', 'reviewer', 'admin']);
export const sourceTypeEnum = pgEnum('source_type', [
  'asi',
  'state_tourism',
  'unesco',
  'ministry_of_tourism',
  'forest_dept',
  'museum_archive',
  'field_survey',
  'other',
]);
export const sourceReliabilityEnum = pgEnum('source_reliability_tier', [
  'official',
  'institutional',
  'secondary_verified',
]);
export const mediaAssetTypeEnum = pgEnum('media_asset_type', [
  'image',
  'video',
  'panorama_360',
  'video_360',
  'glb_3d',
  'usdz_3d',
]);
export const mediaRoleEnum = pgEnum('media_role', [
  'hero',
  'gallery',
  'panorama_360',
  'video',
  'model_3d',
]);
export const attractionKindEnum = pgEnum('attraction_kind', [
  'heritage_monument',
  'natural',
  'spiritual',
  'wildlife_protected',
  'beach_mountain_adventure',
  'museum_cultural_village',
  'viewpoint_poi',
]);
export const experienceKindEnum = pgEnum('experience_kind', [
  'guided_walk',
  'craft_workshop',
  'safari_zone',
  'boat_ferry',
  'cultural_performance',
  'trek',
]);
export const seasonalSuitabilityEnum = pgEnum('seasonal_suitability', [
  'peak',
  'pleasant',
  'monsoon_caution',
  'extreme_weather',
  'closed',
]);
export const relationshipTypeEnum = pgEnum('destination_relationship_type', [
  'nearby_circuit',
  'thematic_pair',
  'gateway_hub',
  'recommended_route_next',
]);
export const stayCategoryEnum = pgEnum('stay_category', [
  'heritage_circuit_area',
  'govt_tourism_bungalow',
  'eco_homestay_cluster',
  'pilgrim_dharamshala_zone',
  'urban_hub',
]);

// ---------------------------------------------------------------------------
// 1. Geography & Administrative Hierarchy
// ---------------------------------------------------------------------------

export const countries = pgTable('countries', {
  id: uuid('id').defaultRandom().primaryKey(),
  isoCode: varchar('iso_code', { length: 2 }).notNull().unique(),
  nameEn: text('name_en').notNull(),
  nameHi: text('name_hi').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const geographicalRegions = pgTable(
  'geographical_regions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: varchar('slug', { length: 64 }).notNull().unique(),
    nameEn: text('name_en').notNull(),
    nameHi: text('name_hi').notNull(),
    descriptionEn: text('description_en'),
    descriptionHi: text('description_hi'),
    boundary: geographyMultiPolygon('boundary'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_geo_regions_boundary_gist').using('gist', table.boundary)],
);

export const states = pgTable(
  'states',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    countryId: uuid('country_id')
      .notNull()
      .references(() => countries.id, { onDelete: 'restrict' }),
    code: varchar('code', { length: 4 }).notNull().unique(),
    territoryType: territoryTypeEnum('territory_type').notNull(),
    region: varchar('region', { length: 32 }).notNull(),
    nameEn: text('name_en').notNull(),
    nameHi: text('name_hi').notNull(),
    capitalEn: text('capital_en').notNull(),
    capitalHi: text('capital_hi').notNull(),
    highlightsEn: text('highlights_en'),
    highlightsHi: text('highlights_hi'),
    centroid: geographyPoint('centroid').notNull(),
    boundary: geographyMultiPolygon('boundary'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_states_centroid_gist').using('gist', table.centroid),
    index('idx_states_boundary_gist').using('gist', table.boundary),
    index('idx_states_region').on(table.region),
  ],
);

export const districts = pgTable(
  'districts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    stateId: uuid('state_id')
      .notNull()
      .references(() => states.id, { onDelete: 'restrict' }),
    regionId: uuid('region_id').references(() => geographicalRegions.id, { onDelete: 'set null' }),
    slug: varchar('slug', { length: 120 }).notNull(),
    lgdCode: varchar('lgd_code', { length: 16 }),
    nameEn: text('name_en').notNull(),
    nameHi: text('name_hi').notNull(),
    centroid: geographyPoint('centroid').notNull(),
    boundary: geographyMultiPolygon('boundary'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('uq_districts_state_slug').on(table.stateId, table.slug),
    index('idx_districts_centroid_gist').using('gist', table.centroid),
  ],
);

// ---------------------------------------------------------------------------
// 2. Editorial Contributors, Attribution, Licensing & Media
// ---------------------------------------------------------------------------

export const contributors = pgTable('contributors', {
  id: uuid('id').defaultRandom().primaryKey(),
  handle: varchar('handle', { length: 64 }).notNull().unique(),
  displayName: text('display_name').notNull(),
  role: contributorRoleEnum('role').notNull().default('editor'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const contentSources = pgTable('content_sources', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  publisher: text('publisher').notNull(),
  sourceType: sourceTypeEnum('source_type').notNull(),
  url: text('url'),
  reliabilityTier: sourceReliabilityEnum('reliability_tier').notNull().default('official'),
  accessedAt: timestamp('accessed_at', { withTimezone: true }).defaultNow().notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const mediaLicenses = pgTable('media_licenses', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: varchar('code', { length: 64 }).notNull().unique(),
  title: text('title').notNull(),
  attributionTemplate: text('attribution_template').notNull(),
  commercialAllowed: boolean('commercial_allowed').notNull().default(false),
  shareAlikeRequired: boolean('share_alike_required').notNull().default(false),
});

export const mediaAssets = pgTable('media_assets', {
  id: uuid('id').defaultRandom().primaryKey(),
  objectKey: text('object_key').notNull().unique(),
  cdnUrl: text('cdn_url').notNull(),
  mediaType: mediaAssetTypeEnum('media_type').notNull(),
  mimeType: varchar('mime_type', { length: 120 }).notNull(),
  width: integer('width'),
  height: integer('height'),
  durationSeconds: integer('duration_seconds'),
  byteSize: integer('byte_size').notNull(),
  creatorAttribution: text('creator_attribution').notNull(),
  licenseId: uuid('license_id')
    .notNull()
    .references(() => mediaLicenses.id, { onDelete: 'restrict' }),
  sourceId: uuid('source_id').references(() => contentSources.id, { onDelete: 'set null' }),
  altTextEn: text('alt_text_en').notNull(),
  altTextHi: text('alt_text_hi').notNull(),
  captionEn: text('caption_en'),
  captionHi: text('caption_hi'),
  cmsStatus: cmsStatusEnum('cms_status').notNull().default('draft'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// 3. Tourism Categories & Destinations
// ---------------------------------------------------------------------------

export const tourismCategories = pgTable('tourism_categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 64 }).notNull().unique(),
  labelEn: text('label_en').notNull(),
  labelHi: text('label_hi').notNull(),
  descriptionEn: text('description_en'),
  descriptionHi: text('description_hi'),
  sortOrder: smallint('sort_order').notNull().default(0),
});

export const destinations = pgTable(
  'destinations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: varchar('slug', { length: 120 }).notNull().unique(),
    stateId: uuid('state_id')
      .notNull()
      .references(() => states.id, { onDelete: 'restrict' }),
    districtId: uuid('district_id').references(() => districts.id, { onDelete: 'set null' }),
    regionId: uuid('region_id').references(() => geographicalRegions.id, { onDelete: 'set null' }),
    primaryCategoryId: uuid('primary_category_id')
      .notNull()
      .references(() => tourismCategories.id, { onDelete: 'restrict' }),
    coordinates: geographyPoint('coordinates').notNull(),
    boundary: geographyMultiPolygon('boundary'),
    suggestedDaysMin: smallint('suggested_days_min').notNull().default(2),
    suggestedDaysMax: smallint('suggested_days_max').notNull().default(3),
    elevationMeters: integer('elevation_meters'),
    nearestRailwayStation: text('nearest_railway_station'),
    nearestAirport: text('nearest_airport'),
    cmsStatus: cmsStatusEnum('cms_status').notNull().default('draft'),
    confidenceLevel: confidenceLevelEnum('confidence_level').notNull().default('preliminary'),
    completenessScore: smallint('completeness_score').notNull().default(0),
    authorId: uuid('author_id').references(() => contributors.id, { onDelete: 'set null' }),
    reviewerId: uuid('reviewer_id').references(() => contributors.id, { onDelete: 'set null' }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_destinations_coords_gist').using('gist', table.coordinates),
    index('idx_destinations_boundary_gist').using('gist', table.boundary),
    index('idx_destinations_status_state').on(table.cmsStatus, table.stateId),
  ],
);

export const destinationTranslations = pgTable(
  'destination_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    destinationId: uuid('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    locale: localeEnum('locale').notNull(),
    name: text('name').notNull(),
    tagline: text('tagline').notNull(),
    overview: text('overview').notNull(),
    historySummary: text('history_summary'),
    gettingThere: text('getting_there'),
    localEtiquette: text('local_etiquette'),
    accessibilityInfo: text('accessibility_info'),
    safetyNote: text('safety_note'),
    seoTitle: text('seo_title'),
    seoDescription: text('seo_description'),
    seoKeywords: text('seo_keywords').array(),
    translationStatus: cmsStatusEnum('translation_status').notNull().default('draft'),
    reviewedById: uuid('reviewed_by_id').references(() => contributors.id, { onDelete: 'set null' }),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('uq_destination_translations_dest_locale').on(table.destinationId, table.locale),
    index('idx_destination_translations_status').on(table.locale, table.translationStatus),
  ],
);

export const destinationCategories = pgTable(
  'destination_categories',
  {
    destinationId: uuid('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => tourismCategories.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.destinationId, table.categoryId] })],
);

export const destinationMedia = pgTable(
  'destination_media',
  {
    destinationId: uuid('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    mediaAssetId: uuid('media_asset_id')
      .notNull()
      .references(() => mediaAssets.id, { onDelete: 'cascade' }),
    role: mediaRoleEnum('role').notNull().default('gallery'),
    sortOrder: smallint('sort_order').notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.destinationId, table.mediaAssetId, table.role] })],
);

// ---------------------------------------------------------------------------
// 4. Attractions & Domain Subtype Profiles
// ---------------------------------------------------------------------------

export const attractions = pgTable(
  'attractions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    destinationId: uuid('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    slug: varchar('slug', { length: 120 }).notNull().unique(),
    attractionKind: attractionKindEnum('attraction_kind').notNull(),
    coordinates: geographyPoint('coordinates').notNull(),
    boundary: geographyMultiPolygon('boundary'),
    suggestedDurationMinutes: integer('suggested_duration_minutes'),
    entryFeeVerified: boolean('entry_fee_verified').notNull().default(false),
    entryFeeIndianInr: integer('entry_fee_indian_inr'),
    entryFeeForeignInr: integer('entry_fee_foreign_inr'),
    entryFeeNoteEn: text('entry_fee_note_en'),
    entryFeeNoteHi: text('entry_fee_note_hi'),
    cmsStatus: cmsStatusEnum('cms_status').notNull().default('draft'),
    confidenceLevel: confidenceLevelEnum('confidence_level').notNull().default('preliminary'),
    authorId: uuid('author_id').references(() => contributors.id, { onDelete: 'set null' }),
    reviewerId: uuid('reviewer_id').references(() => contributors.id, { onDelete: 'set null' }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_attractions_coords_gist').using('gist', table.coordinates),
    index('idx_attractions_dest_status').on(table.destinationId, table.cmsStatus),
    index('idx_attractions_kind').on(table.attractionKind),
  ],
);

export const attractionTranslations = pgTable(
  'attraction_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    attractionId: uuid('attraction_id')
      .notNull()
      .references(() => attractions.id, { onDelete: 'cascade' }),
    locale: localeEnum('locale').notNull(),
    name: text('name').notNull(),
    summary: text('summary').notNull(),
    architecturalOrEcologicalNotes: text('architectural_or_ecological_notes'),
    visitorGuidance: text('visitor_guidance'),
    accessibilityNote: text('accessibility_note'),
    dressCodeOrEtiquette: text('dress_code_or_etiquette'),
    seoTitle: text('seo_title'),
    seoDescription: text('seo_description'),
    translationStatus: cmsStatusEnum('translation_status').notNull().default('draft'),
    reviewedById: uuid('reviewed_by_id').references(() => contributors.id, { onDelete: 'set null' }),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('uq_attraction_translations_attr_locale').on(table.attractionId, table.locale),
  ],
);

export const attractionHeritageProfiles = pgTable('attraction_heritage_profiles', {
  attractionId: uuid('attraction_id')
    .primaryKey()
    .references(() => attractions.id, { onDelete: 'cascade' }),
  dynastyOrPeriod: text('dynasty_or_period'),
  constructionEra: text('construction_era'),
  unescoStatus: varchar('unesco_status', { length: 32 }).notNull().default('none'),
  asiProtectedCode: varchar('asi_protected_code', { length: 64 }),
  architecturalStyle: text('architectural_style'),
});

export const attractionNatureProfiles = pgTable('attraction_nature_profiles', {
  attractionId: uuid('attraction_id')
    .primaryKey()
    .references(() => attractions.id, { onDelete: 'cascade' }),
  landformType: varchar('landform_type', { length: 64 }).notNull(),
  elevationMeters: integer('elevation_meters'),
  trekDistanceKm: integer('trek_distance_km'),
  permitRequired: boolean('permit_required').notNull().default(false),
});

export const attractionSpiritualProfiles = pgTable('attraction_spiritual_profiles', {
  attractionId: uuid('attraction_id')
    .primaryKey()
    .references(() => attractions.id, { onDelete: 'cascade' }),
  tradition: text('tradition').notNull(),
  primaryDeityOrFigure: text('primary_deity_or_figure'),
  pilgrimageCircuit: text('pilgrimage_circuit'),
  photographyAllowed: boolean('photography_allowed'),
  nonFollowerAccessNote: text('non_follower_access_note'),
});

export const attractionWildlifeProfiles = pgTable('attraction_wildlife_profiles', {
  attractionId: uuid('attraction_id')
    .primaryKey()
    .references(() => attractions.id, { onDelete: 'cascade' }),
  designation: varchar('designation', { length: 64 }).notNull(),
  flagshipSpeciesEn: text('flagship_species_en'),
  flagshipSpeciesHi: text('flagship_species_hi'),
  safariBookingAuthority: text('safari_booking_authority'),
  monsoonClosureNote: text('monsoon_closure_note'),
});

export const attractionAdventureProfiles = pgTable('attraction_adventure_profiles', {
  attractionId: uuid('attraction_id')
    .primaryKey()
    .references(() => attractions.id, { onDelete: 'cascade' }),
  activityType: varchar('activity_type', { length: 64 }).notNull(),
  difficultyGrade: varchar('difficulty_grade', { length: 32 }).notNull(),
  maxAltitudeMeters: integer('max_altitude_meters'),
  safetyCertificationRequired: boolean('safety_certification_required').notNull().default(false),
});

export const attractionCulturalProfiles = pgTable('attraction_cultural_profiles', {
  attractionId: uuid('attraction_id')
    .primaryKey()
    .references(() => attractions.id, { onDelete: 'cascade' }),
  siteType: varchar('site_type', { length: 64 }).notNull(),
  collectionFocusEn: text('collection_focus_en'),
  collectionFocusHi: text('collection_focus_hi'),
  audioGuideLanguages: text('audio_guide_languages').array(),
});

export const attractionMedia = pgTable(
  'attraction_media',
  {
    attractionId: uuid('attraction_id')
      .notNull()
      .references(() => attractions.id, { onDelete: 'cascade' }),
    mediaAssetId: uuid('media_asset_id')
      .notNull()
      .references(() => mediaAssets.id, { onDelete: 'cascade' }),
    role: mediaRoleEnum('role').notNull().default('gallery'),
    sortOrder: smallint('sort_order').notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.attractionId, table.mediaAssetId, table.role] })],
);

// ---------------------------------------------------------------------------
// 5. Experiences, Festivals, Cuisine, Informational Stay Guidance & Routes
// ---------------------------------------------------------------------------

export const experiences = pgTable('experiences', {
  id: uuid('id').defaultRandom().primaryKey(),
  destinationId: uuid('destination_id')
    .notNull()
    .references(() => destinations.id, { onDelete: 'cascade' }),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  experienceKind: experienceKindEnum('experience_kind').notNull(),
  durationMinutes: integer('duration_minutes'),
  cmsStatus: cmsStatusEnum('cms_status').notNull().default('draft'),
  confidenceLevel: confidenceLevelEnum('confidence_level').notNull().default('preliminary'),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const experienceTranslations = pgTable(
  'experience_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    experienceId: uuid('experience_id')
      .notNull()
      .references(() => experiences.id, { onDelete: 'cascade' }),
    locale: localeEnum('locale').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    operatorTypeNote: text('operator_type_note'),
    safetyGuidance: text('safety_guidance'),
    translationStatus: cmsStatusEnum('translation_status').notNull().default('draft'),
  },
  (table) => [
    uniqueIndex('uq_experience_translations_exp_locale').on(table.experienceId, table.locale),
  ],
);

export const festivals = pgTable('festivals', {
  id: uuid('id').defaultRandom().primaryKey(),
  stateId: uuid('state_id')
    .notNull()
    .references(() => states.id, { onDelete: 'restrict' }),
  destinationId: uuid('destination_id').references(() => destinations.id, { onDelete: 'set null' }),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  typicalMonths: smallint('typical_months').array().notNull(),
  lunarOrSolarNote: text('lunar_or_solar_note'),
  cmsStatus: cmsStatusEnum('cms_status').notNull().default('draft'),
  confidenceLevel: confidenceLevelEnum('confidence_level').notNull().default('preliminary'),
  publishedAt: timestamp('published_at', { withTimezone: true }),
});

export const festivalTranslations = pgTable(
  'festival_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    festivalId: uuid('festival_id')
      .notNull()
      .references(() => festivals.id, { onDelete: 'cascade' }),
    locale: localeEnum('locale').notNull(),
    name: text('name').notNull(),
    significance: text('significance').notNull(),
    visitorEtiquette: text('visitor_etiquette'),
    translationStatus: cmsStatusEnum('translation_status').notNull().default('draft'),
  },
  (table) => [
    uniqueIndex('uq_festival_translations_fest_locale').on(table.festivalId, table.locale),
  ],
);

export const localCuisines = pgTable('local_cuisines', {
  id: uuid('id').defaultRandom().primaryKey(),
  stateId: uuid('state_id')
    .notNull()
    .references(() => states.id, { onDelete: 'restrict' }),
  destinationId: uuid('destination_id').references(() => destinations.id, { onDelete: 'set null' }),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  courseType: varchar('course_type', { length: 32 }).notNull(),
  dietaryClassification: varchar('dietary_classification', { length: 32 }).notNull(),
  isGiTagged: boolean('is_gi_tagged').notNull().default(false),
  cmsStatus: cmsStatusEnum('cms_status').notNull().default('draft'),
  publishedAt: timestamp('published_at', { withTimezone: true }),
});

export const localCuisineTranslations = pgTable(
  'local_cuisine_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    cuisineId: uuid('cuisine_id')
      .notNull()
      .references(() => localCuisines.id, { onDelete: 'cascade' }),
    locale: localeEnum('locale').notNull(),
    dishName: text('dish_name').notNull(),
    description: text('description').notNull(),
    keyIngredients: text('key_ingredients'),
    whereCommonlyFound: text('where_commonly_found'),
    translationStatus: cmsStatusEnum('translation_status').notNull().default('draft'),
  },
  (table) => [uniqueIndex('uq_cuisine_translations_locale').on(table.cuisineId, table.locale)],
);

export const accommodationAdvisories = pgTable(
  'accommodation_advisories',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    destinationId: uuid('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    slug: varchar('slug', { length: 120 }).notNull().unique(),
    stayCategory: stayCategoryEnum('stay_category').notNull(),
    coordinates: geographyPoint('coordinates'),
    typicalPriceBandEn: text('typical_price_band_en'),
    typicalPriceBandHi: text('typical_price_band_hi'),
    cmsStatus: cmsStatusEnum('cms_status').notNull().default('draft'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
  },
  (table) => [index('idx_accommodation_coords_gist').using('gist', table.coordinates)],
);

export const accommodationAdvisoryTranslations = pgTable(
  'accommodation_advisory_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    advisoryId: uuid('advisory_id')
      .notNull()
      .references(() => accommodationAdvisories.id, { onDelete: 'cascade' }),
    locale: localeEnum('locale').notNull(),
    areaName: text('area_name').notNull(),
    guidanceSummary: text('guidance_summary').notNull(),
    bookingOfficialNote: text('booking_official_note'),
    translationStatus: cmsStatusEnum('translation_status').notNull().default('draft'),
  },
  (table) => [uniqueIndex('uq_accommodation_translations_locale').on(table.advisoryId, table.locale)],
);

export const openingSchedules = pgTable('opening_schedules', {
  id: uuid('id').defaultRandom().primaryKey(),
  entityType: varchar('entity_type', { length: 32 }).notNull(),
  entityId: uuid('entity_id').notNull(),
  seasonLabelEn: text('season_label_en').notNull(),
  seasonLabelHi: text('season_label_hi').notNull(),
  opensAt: varchar('opens_at', { length: 16 }),
  closesAt: varchar('closes_at', { length: 16 }),
  weeklyClosedDays: text('weekly_closed_days').array(),
  visitorGuidanceEn: text('visitor_guidance_en').notNull(),
  visitorGuidanceHi: text('visitor_guidance_hi').notNull(),
  sourceId: uuid('source_id').references(() => contentSources.id, { onDelete: 'set null' }),
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
});

export const seasonalWindows = pgTable('seasonal_windows', {
  id: uuid('id').defaultRandom().primaryKey(),
  destinationId: uuid('destination_id')
    .notNull()
    .references(() => destinations.id, { onDelete: 'cascade' }),
  monthStart: smallint('month_start').notNull(),
  monthEnd: smallint('month_end').notNull(),
  suitability: seasonalSuitabilityEnum('suitability').notNull(),
  summaryEn: text('summary_en').notNull(),
  summaryHi: text('summary_hi').notNull(),
  weatherAdvisoryEn: text('weather_advisory_en'),
  weatherAdvisoryHi: text('weather_advisory_hi'),
});

export const relatedDestinations = pgTable(
  'related_destinations',
  {
    sourceDestinationId: uuid('source_destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    targetDestinationId: uuid('target_destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    relationshipType: relationshipTypeEnum('relationship_type').notNull(),
    approxDistanceKm: integer('approx_distance_km'),
    typicalTransitNoteEn: text('typical_transit_note_en'),
    typicalTransitNoteHi: text('typical_transit_note_hi'),
    sortOrder: smallint('sort_order').notNull().default(0),
  },
  (table) => [
    primaryKey({
      columns: [table.sourceDestinationId, table.targetDestinationId, table.relationshipType],
    }),
  ],
);

// ---------------------------------------------------------------------------
// 6. CMS Source Attribution, Immutable Revisions & Audit Trail
// ---------------------------------------------------------------------------

export const contentSourceLinks = pgTable(
  'content_source_links',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    entityType: varchar('entity_type', { length: 32 }).notNull(),
    entityId: uuid('entity_id').notNull(),
    sourceId: uuid('source_id')
      .notNull()
      .references(() => contentSources.id, { onDelete: 'restrict' }),
    fieldScope: varchar('field_scope', { length: 64 }).notNull().default('all'),
    confidenceNote: text('confidence_note'),
    verifiedAt: timestamp('verified_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('uq_source_links_entity_source_scope').on(
      table.entityType,
      table.entityId,
      table.sourceId,
      table.fieldScope,
    ),
    index('idx_source_links_entity').on(table.entityType, table.entityId),
  ],
);

export const contentRevisions = pgTable(
  'content_revisions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    entityType: varchar('entity_type', { length: 32 }).notNull(),
    entityId: uuid('entity_id').notNull(),
    revisionNumber: integer('revision_number').notNull(),
    cmsStatus: cmsStatusEnum('cms_status').notNull(),
    snapshotJson: jsonb('snapshot_json').notNull(),
    changeSummary: text('change_summary').notNull(),
    createdById: uuid('created_by_id').references(() => contributors.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('uq_content_revisions_entity_rev').on(
      table.entityType,
      table.entityId,
      table.revisionNumber,
    ),
  ],
);

export const editorialAuditLogs = pgTable(
  'editorial_audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    entityType: varchar('entity_type', { length: 32 }).notNull(),
    entityId: uuid('entity_id').notNull(),
    actorId: uuid('actor_id').references(() => contributors.id, { onDelete: 'set null' }),
    actorLabel: varchar('actor_label', { length: 64 }).notNull(),
    action: varchar('action', { length: 64 }).notNull(),
    fromStatus: cmsStatusEnum('from_status'),
    toStatus: cmsStatusEnum('to_status'),
    reason: text('reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_editorial_audit_entity').on(table.entityType, table.entityId)],
);

// ---------------------------------------------------------------------------
// 7. Intelligent Trip Planner & Route Estimate Cache (Phase 5)
// ---------------------------------------------------------------------------

export const travelPaceEnum = pgEnum('travel_pace', ['relaxed', 'balanced', 'active']);
export const budgetTierEnum = pgEnum('budget_tier', ['budget', 'midrange', 'comfort']);
export const transportPreferenceEnum = pgEnum('transport_preference', [
  'rail_road',
  'flight_assisted',
  'road_self',
]);

export const trips = pgTable(
  'trips',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    shareSlug: varchar('share_slug', { length: 32 }).notNull().unique(),
    ownerTokenHash: varchar('owner_token_hash', { length: 128 }).notNull(),
    title: text('title').notNull(),
    locale: localeEnum('locale').notNull().default('en'),
    originLabel: text('origin_label').notNull(),
    originCoordinates: geographyPoint('origin_coordinates').notNull(),
    totalDays: smallint('total_days').notNull(),
    travellersCount: smallint('travellers_count').notNull(),
    pace: travelPaceEnum('pace').notNull().default('balanced'),
    budgetTier: budgetTierEnum('budget_tier').notNull().default('midrange'),
    transportPreference: transportPreferenceEnum('transport_preference')
      .notNull()
      .default('rail_road'),
    accessibilityRequired: boolean('accessibility_required').notNull().default(false),
    familyFriendly: boolean('family_friendly').notNull().default(false),
    interests: text('interests').array().notNull().default([]),
    orderedDestinationSlugs: text('ordered_destination_slugs').array().notNull().default([]),
    totalEstimatedDistanceKm: integer('total_estimated_distance_km').notNull().default(0),
    warnings: jsonb('warnings').notNull().default([]),
    budgetSnapshot: jsonb('budget_snapshot').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('idx_trips_share_slug').on(table.shareSlug),
    index('idx_trips_origin_gist').using('gist', table.originCoordinates),
  ],
);

export const tripDays = pgTable(
  'trip_days',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    dayNumber: smallint('day_number').notNull(),
    focusDestinationSlug: varchar('focus_destination_slug', { length: 120 }).notNull(),
    focusDestinationName: text('focus_destination_name').notNull(),
    summary: text('summary').notNull(),
    totalActivityHours: integer('total_activity_hours').notNull().default(0),
    totalTransitKm: integer('total_transit_km').notNull().default(0),
    paceWarning: text('pace_warning'),
  },
  (table) => [uniqueIndex('uq_trip_days_trip_day').on(table.tripId, table.dayNumber)],
);

export const tripStops = pgTable(
  'trip_stops',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tripDayId: uuid('trip_day_id')
      .notNull()
      .references(() => tripDays.id, { onDelete: 'cascade' }),
    orderIndex: smallint('order_index').notNull(),
    clientStopId: varchar('client_stop_id', { length: 120 }).notNull(),
    destinationSlug: varchar('destination_slug', { length: 120 }).notNull(),
    attractionSlug: varchar('attraction_slug', { length: 120 }),
    title: text('title').notNull(),
    categoryLabel: text('category_label').notNull(),
    coordinates: geographyPoint('coordinates').notNull(),
    estimatedVisitHours: integer('estimated_visit_hours').notNull().default(2),
    transitDistanceFromPrevKm: integer('transit_distance_from_prev_km').notNull().default(0),
    transitMinutesFromPrev: integer('transit_minutes_from_prev').notNull().default(0),
    accessibilityNote: text('accessibility_note'),
    isCustom: boolean('is_custom').notNull().default(false),
  },
  (table) => [index('idx_trip_stops_day_order').on(table.tripDayId, table.orderIndex)],
);

export const tripBudgetItems = pgTable(
  'trip_budget_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    category: varchar('category', { length: 32 }).notNull(),
    labelEn: text('label_en').notNull(),
    labelHi: text('label_hi').notNull(),
    amountInr: integer('amount_inr').notNull(),
    assumption: text('assumption').notNull(),
  },
  (table) => [index('idx_trip_budget_items_trip').on(table.tripId)],
);

export const routeEstimatesCache = pgTable('route_estimates_cache', {
  id: uuid('id').defaultRandom().primaryKey(),
  cacheKey: varchar('cache_key', { length: 128 }).notNull().unique(),
  originLat: text('origin_lat').notNull(),
  originLng: text('origin_lng').notNull(),
  destLat: text('dest_lat').notNull(),
  destLng: text('dest_lng').notNull(),
  mode: transportPreferenceEnum('mode').notNull(),
  distanceKm: integer('distance_km').notNull(),
  estimatedDurationMinutes: integer('estimated_duration_minutes').notNull(),
  providerName: varchar('provider_name', { length: 64 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

