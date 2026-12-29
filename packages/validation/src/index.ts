import { z } from 'zod';
import type { ContentStatus } from '@safarnama/shared-types';

export const LocaleSchema = z.enum(['en', 'hi']);

export const TerritoryTypeSchema = z.enum(['state', 'ut']);

export const IndianRegionSchema = z.enum([
  'North',
  'South',
  'East',
  'West',
  'Central',
  'Northeast',
  'Islands',
]);

export const GeoPointSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const ContentStatusSchema = z.enum([
  'draft',
  'in_review',
  'approved',
  'published',
  'archived',
]);

export const ConfidenceLevelSchema = z.enum([
  'verified_official',
  'verified_cross_checked',
  'preliminary',
]);

export const AttractionKindSchema = z.enum([
  'heritage_monument',
  'natural',
  'spiritual',
  'wildlife_protected',
  'beach_mountain_adventure',
  'museum_cultural_village',
  'viewpoint_poi',
]);

export const MediaAssetTypeSchema = z.enum([
  'image',
  'video',
  'panorama_360',
  'video_360',
  'glb_3d',
  'usdz_3d',
]);

export const TravelPaceSchema = z.enum(['relaxed', 'balanced', 'active']);
export const BudgetTierSchema = z.enum(['budget', 'midrange', 'comfort']);
export const TransportPreferenceSchema = z.enum(['rail_road', 'flight_assisted', 'road_self']);

export const SafeHttpUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'URL must use http:// or https:// protocol');

export const SlugSchema = z
  .string()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case');

export const StateFilterQuerySchema = PaginationQuerySchema.extend({
  type: TerritoryTypeSchema.optional(),
  region: IndianRegionSchema.optional(),
  q: z.string().trim().max(120).optional(),
});

export const DestinationFilterQuerySchema = PaginationQuerySchema.extend({
  locale: LocaleSchema.default('en'),
  stateCode: z.string().trim().min(2).max(4).toUpperCase().optional(),
  category: z.string().trim().max(64).optional(),
  region: z.string().trim().max(64).optional(),
  season: z.enum(['winter', 'summer', 'monsoon']).optional(),
  q: z.string().trim().max(120).optional(),
  minLat: z.coerce.number().min(-90).max(90).optional(),
  minLng: z.coerce.number().min(-180).max(180).optional(),
  maxLat: z.coerce.number().min(-90).max(90).optional(),
  maxLng: z.coerce.number().min(-180).max(180).optional(),
});

export const NearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(1).max(1500).default(100),
  limit: z.coerce.number().int().min(1).max(50).default(15),
  locale: LocaleSchema.default('en'),
  excludeSlug: z.string().trim().max(120).optional(),
});

export const AttractionFilterQuerySchema = PaginationQuerySchema.extend({
  locale: LocaleSchema.default('en'),
  destinationSlug: z.string().trim().max(120).optional(),
  stateCode: z.string().trim().min(2).max(4).toUpperCase().optional(),
  kind: AttractionKindSchema.optional(),
  q: z.string().trim().max(120).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().min(1).max(500).default(50),
});

export const RouteEstimateQuerySchema = z.object({
  originLat: z.coerce.number().min(-90).max(90),
  originLng: z.coerce.number().min(-180).max(180),
  destLat: z.coerce.number().min(-90).max(90),
  destLng: z.coerce.number().min(-180).max(180),
  mode: TransportPreferenceSchema.default('rail_road'),
});

export const GenerateTripInputSchema = z.object({
  title: z.string().trim().min(2).max(140).default('My India Journey'),
  locale: LocaleSchema.default('en'),
  originLabel: z.string().trim().min(2).max(120).default('New Delhi'),
  originCoordinates: GeoPointSchema.default({ lat: 28.6139, lng: 77.209 }),
  destinationSlugs: z.array(SlugSchema).min(1).max(8),
  totalDays: z.coerce.number().int().min(1).max(21).default(5),
  travellersCount: z.coerce.number().int().min(1).max(20).default(2),
  pace: TravelPaceSchema.default('balanced'),
  budgetTier: BudgetTierSchema.default('midrange'),
  transportPreference: TransportPreferenceSchema.default('rail_road'),
  accessibilityRequired: z.boolean().default(false),
  familyFriendly: z.boolean().default(false),
  interests: z.array(z.string().trim().max(48)).max(14).default([]),
});

export const TripStopPersistSchema = z.object({
  id: z.string().trim().min(1).max(120),
  orderIndex: z.coerce.number().int().min(0),
  destinationSlug: z.string().trim().min(1).max(120),
  attractionSlug: z.string().trim().max(120).nullable().optional(),
  title: z.string().trim().min(1).max(160),
  categoryLabel: z.string().trim().min(1).max(80),
  coordinates: GeoPointSchema,
  estimatedVisitHours: z.coerce.number().min(0.5).max(12),
  transitDistanceFromPrevKm: z.coerce.number().min(0).max(10000),
  transitMinutesFromPrev: z.coerce.number().int().min(0).max(20000),
  accessibilityNote: z.string().trim().max(500).nullable().optional(),
  isCustom: z.boolean().optional(),
});

export const TripDayPersistSchema = z.object({
  dayNumber: z.coerce.number().int().min(1).max(30),
  focusDestinationSlug: z.string().trim().min(1).max(120),
  focusDestinationName: z.string().trim().min(1).max(160),
  summary: z.string().trim().max(600),
  totalActivityHours: z.coerce.number().min(0).max(24),
  totalTransitKm: z.coerce.number().min(0).max(10000),
  paceWarning: z.string().trim().max(400).nullable().optional(),
  stops: z.array(TripStopPersistSchema).max(20),
});

export const CreateTripSchema = z.object({
  title: z.string().trim().min(2).max(140),
  locale: LocaleSchema.default('en'),
  originLabel: z.string().trim().min(2).max(120),
  originCoordinates: GeoPointSchema,
  totalDays: z.coerce.number().int().min(1).max(30),
  travellersCount: z.coerce.number().int().min(1).max(20),
  pace: TravelPaceSchema,
  budgetTier: BudgetTierSchema,
  transportPreference: TransportPreferenceSchema,
  accessibilityRequired: z.boolean().default(false),
  familyFriendly: z.boolean().default(false),
  interests: z.array(z.string().trim().max(48)).max(14).default([]),
  orderedDestinationSlugs: z.array(SlugSchema).min(1).max(12),
  days: z.array(TripDayPersistSchema).min(1).max(30),
});

export const UpdateTripSchema = CreateTripSchema.partial();

export const DestinationTranslationInputSchema = z.object({
  locale: LocaleSchema,
  name: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(4).max(260),
  overview: z.string().trim().min(20).max(6000),
  historySummary: z.string().trim().max(4000).optional(),
  gettingThere: z.string().trim().max(2000).optional(),
  localEtiquette: z.string().trim().max(2000).optional(),
  accessibilityInfo: z.string().trim().max(2000).optional(),
  safetyNote: z.string().trim().max(2000).optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  seoKeywords: z.array(z.string().trim().min(1).max(60)).max(15).optional(),
});

export const CreateDestinationCmsSchema = z.object({
  slug: SlugSchema,
  stateCode: z.string().trim().min(2).max(4).toUpperCase(),
  districtSlug: z.string().trim().max(120).optional(),
  regionSlug: z.string().trim().max(120).optional(),
  primaryCategorySlug: SlugSchema,
  categorySlugs: z.array(SlugSchema).max(8).optional(),
  coordinates: GeoPointSchema,
  suggestedDaysMin: z.coerce.number().int().min(1).max(30).default(2),
  suggestedDaysMax: z.coerce.number().int().min(1).max(30).default(3),
  elevationMeters: z.coerce.number().int().min(-100).max(8850).nullable().optional(),
  nearestRailwayStation: z.string().trim().max(160).optional(),
  nearestAirport: z.string().trim().max(160).optional(),
  confidenceLevel: ConfidenceLevelSchema.default('preliminary'),
  authorHandle: z.string().trim().min(2).max(64),
  changeSummary: z.string().trim().min(3).max(400).default('Initial draft created'),
  translations: z.array(DestinationTranslationInputSchema).min(1).max(2),
  sourceIds: z.array(z.string().uuid()).max(20).optional(),
});

export const UpdateDestinationCmsSchema = z.object({
  primaryCategorySlug: SlugSchema.optional(),
  categorySlugs: z.array(SlugSchema).max(8).optional(),
  coordinates: GeoPointSchema.optional(),
  suggestedDaysMin: z.coerce.number().int().min(1).max(30).optional(),
  suggestedDaysMax: z.coerce.number().int().min(1).max(30).optional(),
  elevationMeters: z.coerce.number().int().min(-100).max(8850).nullable().optional(),
  nearestRailwayStation: z.string().trim().max(160).nullable().optional(),
  nearestAirport: z.string().trim().max(160).nullable().optional(),
  confidenceLevel: ConfidenceLevelSchema.optional(),
  editorHandle: z.string().trim().min(2).max(64),
  changeSummary: z.string().trim().min(3).max(400),
  translations: z.array(DestinationTranslationInputSchema).min(1).max(2).optional(),
});

export const CmsTransitionSchema = z.object({
  targetStatus: ContentStatusSchema,
  actorHandle: z.string().trim().min(2).max(64),
  reason: z.string().trim().min(3).max(500),
});

export const CreateSourceSchema = z.object({
  title: z.string().trim().min(3).max(240),
  publisher: z.string().trim().min(2).max(160),
  sourceType: z.enum([
    'asi',
    'state_tourism',
    'unesco',
    'ministry_of_tourism',
    'forest_dept',
    'museum_archive',
    'field_survey',
    'other',
  ]),
  url: SafeHttpUrlSchema.optional(),
  reliabilityTier: z.enum(['official', 'institutional', 'secondary_verified']).default('official'),
  notes: z.string().trim().max(1000).optional(),
});

export const CreateMediaAssetSchema = z.object({
  objectKey: z
    .string()
    .trim()
    .min(3)
    .max(300)
    .regex(/^[a-zA-Z0-9/_\-.]+$/, 'Invalid object key characters'),
  cdnUrl: SafeHttpUrlSchema,
  mediaType: MediaAssetTypeSchema,
  mimeType: z.string().trim().min(3).max(120),
  width: z.coerce.number().int().positive().max(30000).optional(),
  height: z.coerce.number().int().positive().max(30000).optional(),
  durationSeconds: z.coerce.number().int().nonnegative().max(86400).optional(),
  byteSize: z.coerce.number().int().positive().max(500_000_000),
  creatorAttribution: z.string().trim().min(2).max(240),
  licenseCode: z.string().trim().min(2).max(64),
  sourceId: z.string().uuid().optional(),
  altTextEn: z.string().trim().min(3).max(300),
  altTextHi: z.string().trim().min(3).max(300),
  captionEn: z.string().trim().max(500).optional(),
  captionHi: z.string().trim().max(500).optional(),
});

export const ALLOWED_CMS_TRANSITIONS: Readonly<Record<ContentStatus, readonly ContentStatus[]>> = {
  draft: ['in_review', 'archived'],
  in_review: ['draft', 'approved', 'published', 'archived'],
  approved: ['published', 'draft', 'archived'],
  published: ['archived', 'in_review'],
  archived: ['draft'],
};

export function canTransitionCmsStatus(from: ContentStatus, to: ContentStatus): boolean {
  return ALLOWED_CMS_TRANSITIONS[from].includes(to);
}

export const AssistantTurnSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(2000),
});

export const AssistantChatRequestSchema = z.object({
  message: z.string().trim().min(2).max(1500),
  locale: LocaleSchema.default('en'),
  history: z.array(AssistantTurnSchema).max(10).default([]),
  currentItinerary: TripDayPersistSchema.array().max(21).optional(),
  preferredOriginLabel: z.string().trim().max(120).optional(),
  preferredBudgetTier: BudgetTierSchema.optional(),
  preferredDays: z.coerce.number().int().min(1).max(21).optional(),
  includeItineraryPreview: z.boolean().default(true),
});

export const AssistantRetrieveSchema = z.object({
  query: z.string().trim().min(2).max(500),
  locale: LocaleSchema.default('en'),
  limit: z.coerce.number().int().min(1).max(12).default(5),
});

export function parseWithSchema<T>(schema: z.ZodSchema<T>, input: unknown): T {
  return schema.parse(input);
}
