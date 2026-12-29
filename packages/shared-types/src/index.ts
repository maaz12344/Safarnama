export type Locale = 'en' | 'hi';

export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'hi'] as const;

export interface BilingualText {
  en: string;
  hi: string;
}

export type IndianRegion =
  | 'North'
  | 'South'
  | 'East'
  | 'West'
  | 'Central'
  | 'Northeast'
  | 'Islands';

export type TerritoryType = 'state' | 'ut';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export type ContentStatus = 'draft' | 'in_review' | 'approved' | 'published' | 'archived';

export type ConfidenceLevel = 'verified_official' | 'verified_cross_checked' | 'preliminary';

export type AttractionKind =
  | 'heritage_monument'
  | 'natural'
  | 'spiritual'
  | 'wildlife_protected'
  | 'beach_mountain_adventure'
  | 'museum_cultural_village'
  | 'viewpoint_poi';

export type MediaAssetType =
  | 'image'
  | 'video'
  | 'panorama_360'
  | 'video_360'
  | 'glb_3d'
  | 'usdz_3d';

export type ContributorRole = 'editor' | 'reviewer' | 'admin';

export type TravelPace = 'relaxed' | 'balanced' | 'active';
export type BudgetTier = 'budget' | 'midrange' | 'comfort';
export type TransportPreference = 'rail_road' | 'flight_assisted' | 'road_self';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface StateSummaryDto {
  id: string;
  code: string;
  territoryType: TerritoryType;
  region: IndianRegion;
  nameEn: string;
  nameHi: string;
  capitalEn: string;
  capitalHi: string;
  highlightsEn?: string | null;
  highlightsHi?: string | null;
  centroid: GeoPoint;
  publishedDestinationCount: number;
}

export interface TourismCategoryDto {
  id: string;
  slug: string;
  labelEn: string;
  labelHi: string;
  descriptionEn: string | null;
  descriptionHi: string | null;
}

export interface DestinationSummaryDto {
  id: string;
  slug: string;
  stateCode: string;
  stateNameEn: string;
  stateNameHi: string;
  regionNameEn: string | null;
  primaryCategorySlug: string;
  categorySlugs?: string[];
  coordinates: GeoPoint;
  distanceKm?: number;
  suggestedDaysMin: number;
  suggestedDaysMax: number;
  bestSeasonLabel?: string | null;
  isHiddenGem?: boolean;
  hasVirtual3D?: boolean;
  confidenceLevel: ConfidenceLevel;
  cmsStatus: ContentStatus;
  publishedAt: string | null;
  locale: Locale;
  name: string;
  tagline: string;
  overview: string;
  heroImageUrl: string | null;
  heroAltText: string | null;
}

export interface DestinationDetailDto extends DestinationSummaryDto {
  translationFallback: boolean;
  elevationMeters: number | null;
  nearestRailwayStation: string | null;
  nearestAirport: string | null;
  historySummary: string | null;
  gettingThere: string | null;
  localEtiquette: string | null;
  accessibilityInfo: string | null;
  safetyNote: string | null;
  seo: {
    title: string | null;
    description: string | null;
  };
  categories: Array<{ slug: string; label_en: string; label_hi: string }>;
  media: Array<{
    cdn_url: string;
    media_type: string;
    role: string;
    creator_attribution: string;
    license_code: string;
    alt_text_en: string;
    alt_text_hi: string;
  }>;
  attractions: AttractionSummaryDto[];
  experiences: Array<{
    slug: string;
    experienceKind: string;
    durationMinutes: number | null;
    title: string;
    description: string;
    safetyGuidance: string | null;
  }>;
  festivals: Array<{
    slug: string;
    typicalMonths: number[];
    name: string;
    significance: string;
    visitorEtiquette: string | null;
  }>;
  cuisines: Array<{
    slug: string;
    courseType: string;
    dietaryClassification: string;
    dishName: string;
    description: string;
    whereCommonlyFound: string | null;
  }>;
  seasonalWindows: Array<{
    month_start: number;
    month_end: number;
    suitability: string;
    summary_en: string;
    summary_hi: string;
  }>;
  relatedDestinations: Array<{
    slug: string;
    relationship_type: string;
    approx_distance_km: number | null;
    name: string;
  }>;
  sources: Array<{
    title: string;
    publisher: string;
    source_type: string;
    url: string | null;
    reliability_tier: string;
  }>;
  dailyBudgetBenchmarksInr?: {
    budget: number;
    midrange: number;
    comfort: number;
    note: string;
  };
}

export interface AttractionSummaryDto {
  id: string;
  slug: string;
  destinationSlug: string;
  attractionKind: AttractionKind;
  coordinates: GeoPoint;
  distanceKm?: number;
  suggestedDurationMinutes: number | null;
  entryFeeVerified: boolean;
  entryFeeIndianInr: number | null;
  entryFeeForeignInr: number | null;
  confidenceLevel: ConfidenceLevel;
  locale: Locale;
  name: string;
  summary: string;
}

export interface MapClientConfigDto {
  provider: 'maplibre-osm' | 'mapbox' | 'none';
  styleUrl: string;
  useEmbeddedVectorBasemap: boolean;
  attributionText: string;
  defaultCenter: GeoPoint;
  defaultZoom: number;
  tilePolicyNote: string;
}

export interface RouteEstimateDto {
  origin: GeoPoint;
  destination: GeoPoint;
  mode: TransportPreference;
  distanceKm: number;
  estimatedDurationMinutes: number;
  providerName: string;
  isLiveTraffic: false;
  isEstimated: true;
  assumptionNote: string;
}

export interface TripStopDto {
  id: string;
  orderIndex: number;
  destinationSlug: string;
  attractionSlug?: string | null;
  title: string;
  categoryLabel: string;
  coordinates: GeoPoint;
  estimatedVisitHours: number;
  transitDistanceFromPrevKm: number;
  transitMinutesFromPrev: number;
  accessibilityNote?: string | null;
  isCustom?: boolean;
}

export interface TripDayDto {
  dayNumber: number;
  focusDestinationSlug: string;
  focusDestinationName: string;
  summary: string;
  totalActivityHours: number;
  totalTransitKm: number;
  paceWarning?: string | null;
  stops: TripStopDto[];
}

export interface TripBudgetCategoryDto {
  category: 'accommodation' | 'transport' | 'food' | 'activities' | 'contingency';
  labelEn: string;
  labelHi: string;
  amountInr: number;
  assumption: string;
}

export interface TripBudgetBreakdownDto {
  currency: 'INR';
  tier: BudgetTier;
  travellersCount: number;
  totalDays: number;
  totalEstimatedInr: number;
  perPersonPerDayInr: number;
  disclaimer: string;
  assumptionsUpdatedAt: string;
  items: TripBudgetCategoryDto[];
}

export interface TripPlanDto {
  id?: string;
  shareSlug?: string;
  title: string;
  locale: Locale;
  originLabel: string;
  originCoordinates: GeoPoint;
  totalDays: number;
  travellersCount: number;
  pace: TravelPace;
  budgetTier: BudgetTier;
  transportPreference: TransportPreference;
  accessibilityRequired: boolean;
  familyFriendly: boolean;
  interests: string[];
  orderedDestinationSlugs: string[];
  totalEstimatedDistanceKm: number;
  warnings: string[];
  days: TripDayDto[];
  budget: TripBudgetBreakdownDto;
  updatedAt: string;
}

export interface CreateTripResponseDto {
  trip: TripPlanDto;
  id: string;
  shareSlug: string;
  ownerToken: string;
}

export interface CmsTransitionResult {
  entityType: 'destination' | 'attraction';
  entityId: string;
  fromStatus: ContentStatus;
  toStatus: ContentStatus;
  revisionNumber: number;
  publishedAt: string | null;
  archivedAt: string | null;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta: {
    requestId: string;
    timestamp: string;
    version: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    requestId: string;
    timestamp: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface HealthPayload {
  status: 'ok';
  service: string;
  uptimeSeconds: number;
  environment: string;
}

export interface ReadinessPayload {
  status: 'ready' | 'degraded';
  service: string;
  checks: {
    database: {
      status: 'up' | 'down';
      postgisVersion?: string;
      latencyMs?: number;
      note?: string;
    };
  };
}

export interface AssistantTurnInput {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantCitationDto {
  sourceId: string;
  title: string;
  publisher: string;
  destinationSlug: string;
  destinationName: string;
  reliabilityTier: string;
  url: string | null;
}

export interface AssistantReferencedDestinationDto {
  slug: string;
  name: string;
  stateName: string;
  primaryCategorySlug: string;
}

export interface AssistantMetricsDto {
  latencyMs: number;
  retrievalLatencyMs: number;
  provider: string;
  model: string;
  inputTokensEstimated: number;
  outputTokensEstimated: number;
  estimatedCostInr: number;
  promptInjectionBlocked: boolean;
  piiRedacted: boolean;
}

export interface AssistantResponseDto {
  answer: string;
  locale: Locale;
  isGrounded: boolean;
  isUncertain: boolean;
  clarificationQuestion: string | null;
  followUpSuggestions: string[];
  citations: AssistantCitationDto[];
  referencedDestinations: AssistantReferencedDestinationDto[];
  proposedItinerary: TripPlanDto | null;
  distinctionSummary: {
    verifiedFactsNote: string;
    recommendationsNote: string;
    unavailableFieldsNote: string;
  };
  metrics: AssistantMetricsDto;
}

export type VirtualExperienceModality =
  | 'photo_360'
  | 'video_360'
  | 'interactive_3d'
  | 'webxr_vr'
  | 'external_headset';

export interface VirtualHotspotDto {
  id: string;
  yawDeg: number;
  pitchDeg: number;
  position3d: [number, number, number];
  titleEn: string;
  titleHi: string;
  detailEn: string;
  detailHi: string;
  verificationTag: 'verified_history' | 'architectural_observation' | 'visitor_advisory';
}

export interface VirtualSceneDto {
  id: string;
  slug: string;
  destinationSlug: string;
  titleEn: string;
  titleHi: string;
  locationLabelEn: string;
  locationLabelHi: string;
  availableModalities: VirtualExperienceModality[];
  activeModalityDefault: VirtualExperienceModality;
  panoramaImageUrl: string;
  video360Available: boolean;
  video360NoteEn: string;
  video360NoteHi: string;
  archetype3d: 'hampi_chariot' | 'konark_temple' | 'ladakh_chorten';
  creatorAttribution: string;
  licenseCode: string;
  mediaDisclosureEn: string;
  mediaDisclosureHi: string;
  audioGuideEn: string;
  audioGuideHi: string;
  externalHeadsetNoteEn: string;
  externalHeadsetNoteHi: string;
  hotspots: VirtualHotspotDto[];
}

export interface ArLayerNoteDto {
  id: string;
  layerKind: 'verified_extant' | 'interpretive_reconstruction';
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  sourceCitation: string;
}

export interface ArReconstructionDto {
  id: string;
  slug: string;
  destinationSlug: string;
  archetype3d: 'hampi_chariot' | 'konark_temple' | 'ladakh_chorten';
  titleEn: string;
  titleHi: string;
  eraLabelEn: string;
  eraLabelHi: string;
  dimensionsMeters: { width: number; depth: number; height: number };
  recommendedSurfaceEn: string;
  recommendedSurfaceHi: string;
  lightingGuidanceEn: string;
  lightingGuidanceHi: string;
  provenanceSources: Array<{ title: string; publisher: string; reliability: string }>;
  licenseCode: string;
  creatorAttribution: string;
  hasHypotheticalReconstruction: boolean;
  historicalAccuracyNoticeEn: string;
  historicalAccuracyNoticeHi: string;
  layers: ArLayerNoteDto[];
}

export function formatInr(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
