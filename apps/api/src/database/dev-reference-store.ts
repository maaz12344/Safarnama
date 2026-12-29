import type {
  AttractionSummaryDto,
  DestinationDetailDto,
  DestinationSummaryDto,
  Locale,
  PaginatedResult,
  StateSummaryDto,
  TourismCategoryDto,
  TripPlanDto,
} from '@safarnama/shared-types';
import { haversineKm } from '@safarnama/shared-types';
import { getApiEnv } from '../config/env.js';
import type { AttractionFilters } from '../attractions/attractions.service.js';
import type { DestinationFilters, NearbyDestinationFilters } from '../destinations/destinations.service.js';
import type { StateQueryFilters } from '../geography/geography.service.js';
import {
  ALL_14_CATEGORIES,
  ALL_36_STATES_AND_UTS,
  GEOGRAPHICAL_REGIONS,
  PILOT_DESTINATIONS,
  type PilotDestinationSeed,
} from './seed-data/reference-data.js';

export interface StoredTripRecord {
  id: string;
  shareSlug: string;
  ownerTokenHash: string;
  trip: TripPlanDto;
}

const IN_MEMORY_TRIPS = new Map<string, StoredTripRecord>();
const IN_MEMORY_TRIP_BY_SLUG = new Map<string, string>();

export function isDbUnavailableInDev(error: unknown): boolean {
  const env = getApiEnv();
  if (env.NODE_ENV === 'production') {
    return false;
  }
  const msg = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  return (
    code === 'ECONNREFUSED' ||
    code === 'ENOTFOUND' ||
    code === 'ETIMEDOUT' ||
    code === '3D000' ||
    code === '42P01' ||
    /ECONNREFUSED|connect|timeout|relation .* does not exist/i.test(msg)
  );
}

function seasonMatchesMonths(
  season: 'winter' | 'summer' | 'monsoon',
  windows: PilotDestinationSeed['seasonalWindows'],
): boolean {
  const targetMonths: Record<'winter' | 'summer' | 'monsoon', number[]> = {
    winter: [11, 12, 1, 2],
    summer: [3, 4, 5, 6],
    monsoon: [7, 8, 9],
  };
  const desired = targetMonths[season];
  return windows.some((win) => {
    if (win.suitability !== 'peak' && win.suitability !== 'pleasant') {
      return false;
    }
    return desired.some((m) =>
      win.monthStart <= win.monthEnd
        ? m >= win.monthStart && m <= win.monthEnd
        : m >= win.monthStart || m <= win.monthEnd,
    );
  });
}

function findState(code: string) {
  return ALL_36_STATES_AND_UTS.find((s) => s.code === code);
}

function findRegion(slug: string) {
  return GEOGRAPHICAL_REGIONS.find((r) => r.slug === slug);
}

function mapPilotToSummary(
  seed: PilotDestinationSeed,
  locale: Locale,
  distanceKm?: number,
): DestinationSummaryDto {
  const state = findState(seed.stateCode);
  const region = findRegion(seed.regionSlug);
  const copy = locale === 'hi' ? seed.hi : seed.en;

  return {
    id: `dev-dest-${seed.slug}`,
    slug: seed.slug,
    stateCode: seed.stateCode,
    stateNameEn: state?.nameEn ?? seed.stateCode,
    stateNameHi: state?.nameHi ?? seed.stateCode,
    regionNameEn: region?.nameEn ?? null,
    primaryCategorySlug: seed.primaryCategorySlug,
    categorySlugs: [...seed.categorySlugs],
    coordinates: seed.coordinates,
    ...(distanceKm !== undefined ? { distanceKm } : {}),
    suggestedDaysMin: seed.suggestedDaysMin,
    suggestedDaysMax: seed.suggestedDaysMax,
    bestSeasonLabel: locale === 'hi' ? seed.bestSeasonLabelHi : seed.bestSeasonLabelEn,
    isHiddenGem: seed.isHiddenGem,
    hasVirtual3D: seed.hasVirtual3D,
    confidenceLevel: seed.confidenceLevel,
    cmsStatus: seed.cmsStatus,
    publishedAt: '2026-01-15T00:00:00.000Z',
    locale,
    name: copy.name,
    tagline: copy.tagline,
    overview: copy.overview,
    heroImageUrl: seed.heroImageUrl,
    heroAltText: locale === 'hi' ? seed.heroAltHi : seed.heroAltEn,
  };
}

export const DevReferenceStore = {
  listStates(filters: StateQueryFilters): PaginatedResult<StateSummaryDto> {
    const q = filters.q?.trim().toLowerCase();
    const publishedCounts = new Map<string, number>();
    for (const dest of PILOT_DESTINATIONS) {
      if (dest.cmsStatus === 'published') {
        publishedCounts.set(dest.stateCode, (publishedCounts.get(dest.stateCode) ?? 0) + 1);
      }
    }

    const filtered = ALL_36_STATES_AND_UTS.filter((st) => {
      if (filters.type && st.territoryType !== filters.type) return false;
      if (filters.region && st.region !== filters.region) return false;
      if (q) {
        const hay = `${st.nameEn} ${st.nameHi} ${st.capitalEn} ${st.code} ${st.highlightsEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) =>
      a.territoryType !== b.territoryType
        ? a.territoryType.localeCompare(b.territoryType)
        : a.nameEn.localeCompare(b.nameEn),
    );

    const total = filtered.length;
    const start = (filters.page - 1) * filters.limit;
    const items: StateSummaryDto[] = filtered.slice(start, start + filters.limit).map((st) => ({
      id: `dev-state-${st.code.toLowerCase()}`,
      code: st.code,
      territoryType: st.territoryType,
      region: st.region,
      nameEn: st.nameEn,
      nameHi: st.nameHi,
      capitalEn: st.capitalEn,
      capitalHi: st.capitalHi,
      highlightsEn: st.highlightsEn,
      highlightsHi: st.highlightsHi,
      centroid: st.centroid,
      publishedDestinationCount: publishedCounts.get(st.code) ?? 0,
    }));

    return {
      items,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / filters.limit)),
      },
    };
  },

  getStateByCode(code: string) {
    const normalized = code.trim().toUpperCase();
    const st = findState(normalized);
    if (!st) return null;
    const publishedCount = PILOT_DESTINATIONS.filter(
      (d) => d.cmsStatus === 'published' && d.stateCode === st.code,
    ).length;

    return {
      id: `dev-state-${st.code.toLowerCase()}`,
      code: st.code,
      territoryType: st.territoryType,
      region: st.region,
      nameEn: st.nameEn,
      nameHi: st.nameHi,
      capitalEn: st.capitalEn,
      capitalHi: st.capitalHi,
      highlightsEn: st.highlightsEn,
      highlightsHi: st.highlightsHi,
      centroid: st.centroid,
      publishedDestinationCount: publishedCount,
      districts: [],
    };
  },

  listRegions() {
    return GEOGRAPHICAL_REGIONS.map((reg) => ({
      id: `dev-region-${reg.slug}`,
      slug: reg.slug,
      nameEn: reg.nameEn,
      nameHi: reg.nameHi,
      descriptionEn: reg.descriptionEn,
      descriptionHi: reg.descriptionHi,
    }));
  },

  listCategories(): TourismCategoryDto[] {
    return ALL_14_CATEGORIES.map((cat) => ({
      id: `dev-cat-${cat.slug}`,
      slug: cat.slug,
      labelEn: cat.labelEn,
      labelHi: cat.labelHi,
      descriptionEn: cat.descriptionEn,
      descriptionHi: cat.descriptionHi,
    }));
  },

  listPublishedDestinations(
    filters: DestinationFilters & { season?: 'winter' | 'summer' | 'monsoon' },
  ): PaginatedResult<DestinationSummaryDto> {
    const q = filters.q?.trim().toLowerCase();
    const hasBbox =
      filters.minLat !== undefined &&
      filters.minLng !== undefined &&
      filters.maxLat !== undefined &&
      filters.maxLng !== undefined;

    const filtered = PILOT_DESTINATIONS.filter((dest) => {
      if (dest.cmsStatus !== 'published') return false;
      if (filters.stateCode && dest.stateCode !== filters.stateCode.toUpperCase()) return false;
      if (filters.region && dest.regionSlug !== filters.region) return false;
      if (filters.category && !dest.categorySlugs.includes(filters.category)) return false;
      if (filters.season && !seasonMatchesMonths(filters.season, dest.seasonalWindows)) return false;
      if (hasBbox) {
        if (
          dest.coordinates.lat < (filters.minLat as number) ||
          dest.coordinates.lat > (filters.maxLat as number) ||
          dest.coordinates.lng < (filters.minLng as number) ||
          dest.coordinates.lng > (filters.maxLng as number)
        ) {
          return false;
        }
      }
      if (q) {
        const st = findState(dest.stateCode);
        const hay = `${dest.en.name} ${dest.en.tagline} ${dest.en.overview} ${dest.hi.name} ${dest.hi.tagline} ${st?.nameEn ?? ''} ${st?.nameHi ?? ''} ${dest.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const total = filtered.length;
    const start = (filters.page - 1) * filters.limit;
    const items = filtered
      .slice(start, start + filters.limit)
      .map((d) => mapPilotToSummary(d, filters.locale));

    return {
      items,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / filters.limit)),
      },
    };
  },

  findNearbyDestinations(filters: NearbyDestinationFilters): DestinationSummaryDto[] {
    return PILOT_DESTINATIONS.filter((d) => d.cmsStatus === 'published' && d.slug !== filters.excludeSlug)
      .map((d) => ({
        seed: d,
        distanceKm: haversineKm({ lat: filters.lat, lng: filters.lng }, d.coordinates),
      }))
      .filter((entry) => entry.distanceKm <= filters.radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, filters.limit)
      .map((entry) => mapPilotToSummary(entry.seed, filters.locale, entry.distanceKm));
  },

  getPublishedDestinationBySlug(slug: string, locale: Locale): DestinationDetailDto | null {
    const seed = PILOT_DESTINATIONS.find((d) => d.slug === slug && d.cmsStatus === 'published');
    if (!seed) return null;
    const summary = mapPilotToSummary(seed, locale);
    const copy = locale === 'hi' ? seed.hi : seed.en;

    const categories = seed.categorySlugs
      .map((catSlug) => ALL_14_CATEGORIES.find((c) => c.slug === catSlug))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .map((c) => ({ slug: c.slug, label_en: c.labelEn, label_hi: c.labelHi }));

    const attractions: AttractionSummaryDto[] = seed.attractions
      .filter((a) => a.cmsStatus === 'published')
      .map((a) => ({
        id: `dev-attr-${a.slug}`,
        slug: a.slug,
        destinationSlug: seed.slug,
        attractionKind: a.kind,
        coordinates: a.coordinates,
        suggestedDurationMinutes: a.suggestedDurationMinutes,
        entryFeeVerified: false,
        entryFeeIndianInr: null,
        entryFeeForeignInr: null,
        confidenceLevel: a.confidenceLevel,
        locale,
        name: locale === 'hi' ? a.hiName : a.enName,
        summary: locale === 'hi' ? a.hiSummary : a.enSummary,
      }));

    const experiences = seed.experiences.map((e) => ({
      slug: e.slug,
      experienceKind: e.experienceKind,
      durationMinutes: e.durationMinutes,
      title: locale === 'hi' ? e.hiTitle : e.enTitle,
      description: locale === 'hi' ? e.hiDescription : e.enDescription,
      safetyGuidance: locale === 'hi' ? e.hiSafetyGuidance : e.enSafetyGuidance,
    }));

    const festivals = seed.festivals.map((f) => ({
      slug: f.slug,
      typicalMonths: f.typicalMonths,
      name: locale === 'hi' ? f.hiName : f.enName,
      significance: locale === 'hi' ? f.hiSignificance : f.enSignificance,
      visitorEtiquette: locale === 'hi' ? f.hiVisitorEtiquette : f.enVisitorEtiquette,
    }));

    const cuisines = seed.cuisines.map((c) => ({
      slug: c.slug,
      courseType: c.courseType,
      dietaryClassification: c.dietaryClassification,
      dishName: locale === 'hi' ? c.hiDishName : c.enDishName,
      description: locale === 'hi' ? c.hiDescription : c.enDescription,
      whereCommonlyFound: locale === 'hi' ? c.hiWhereFound : c.enWhereFound,
    }));

    const relatedDestinations = seed.relatedSlugs
      .map((rel) => {
        const target = PILOT_DESTINATIONS.find(
          (d) => d.slug === rel.targetSlug && d.cmsStatus === 'published',
        );
        if (!target) return null;
        return {
          slug: target.slug,
          relationship_type: rel.relationshipType,
          approx_distance_km: rel.approxDistanceKm,
          name: locale === 'hi' ? target.hi.name : target.en.name,
        };
      })
      .filter((r): r is NonNullable<typeof r> => Boolean(r));

    return {
      ...summary,
      translationFallback: false,
      elevationMeters: seed.elevationMeters,
      nearestRailwayStation: seed.nearestRailwayStation,
      nearestAirport: seed.nearestAirport,
      historySummary: copy.historySummary,
      gettingThere: copy.gettingThere,
      localEtiquette: copy.localEtiquette,
      accessibilityInfo: copy.accessibilityInfo,
      safetyNote: copy.safetyNote,
      seo: {
        title:
          locale === 'hi'
            ? `${copy.name} यात्रा मार्गदर्शिका | सफ़रनामा`
            : `${copy.name} Travel Guide & Heritage | Safarnama`,
        description: copy.tagline,
      },
      categories,
      media: [
        {
          cdn_url: seed.heroImageUrl,
          media_type: 'image',
          role: 'hero',
          creator_attribution: 'Safarnama Editorial Asset Library',
          license_code: 'COMMISSIONED-SAFARNAMA',
          alt_text_en: seed.heroAltEn,
          alt_text_hi: seed.heroAltHi,
        },
      ],
      attractions,
      experiences,
      festivals,
      cuisines,
      seasonalWindows: seed.seasonalWindows.map((w) => ({
        month_start: w.monthStart,
        month_end: w.monthEnd,
        suitability: w.suitability,
        summary_en: w.enSummary,
        summary_hi: w.hiSummary,
      })),
      relatedDestinations,
      sources: [
        {
          title: 'UNESCO World Heritage List & State Tourism Advisories',
          publisher: 'UNESCO / State Tourism Directories',
          source_type: 'unesco',
          url: 'https://whc.unesco.org/en/statesparties/in',
          reliability_tier: 'official',
        },
      ],
      dailyBudgetBenchmarksInr: {
        budget: seed.dailyBudgetBenchmarksInr.budget,
        midrange: seed.dailyBudgetBenchmarksInr.midrange,
        comfort: seed.dailyBudgetBenchmarksInr.comfort,
        note:
          locale === 'hi'
            ? seed.dailyBudgetBenchmarksInr.noteHi
            : seed.dailyBudgetBenchmarksInr.noteEn,
      },
    };
  },

  listPublishedAttractions(filters: AttractionFilters): PaginatedResult<AttractionSummaryDto> {
    const q = filters.q?.trim().toLowerCase();
    const hasSpatial = filters.lat !== undefined && filters.lng !== undefined;

    const all: AttractionSummaryDto[] = [];
    for (const dest of PILOT_DESTINATIONS) {
      if (dest.cmsStatus !== 'published') continue;
      if (filters.destinationSlug && dest.slug !== filters.destinationSlug) continue;
      if (filters.stateCode && dest.stateCode !== filters.stateCode.toUpperCase()) continue;

      for (const attr of dest.attractions) {
        if (attr.cmsStatus !== 'published') continue;
        if (filters.kind && attr.kind !== filters.kind) continue;

        const name = filters.locale === 'hi' ? attr.hiName : attr.enName;
        const summary = filters.locale === 'hi' ? attr.hiSummary : attr.enSummary;
        if (q) {
          const hay = `${attr.enName} ${attr.enSummary} ${attr.hiName} ${attr.hiSummary}`.toLowerCase();
          if (!hay.includes(q)) continue;
        }

        let distanceKm: number | undefined;
        if (hasSpatial) {
          distanceKm = haversineKm({ lat: filters.lat!, lng: filters.lng! }, attr.coordinates);
          if (distanceKm > filters.radiusKm) continue;
        }

        all.push({
          id: `dev-attr-${attr.slug}`,
          slug: attr.slug,
          destinationSlug: dest.slug,
          attractionKind: attr.kind,
          coordinates: attr.coordinates,
          ...(distanceKm !== undefined ? { distanceKm } : {}),
          suggestedDurationMinutes: attr.suggestedDurationMinutes,
          entryFeeVerified: false,
          entryFeeIndianInr: null,
          entryFeeForeignInr: null,
          confidenceLevel: attr.confidenceLevel,
          locale: filters.locale,
          name,
          summary,
        });
      }
    }

    if (hasSpatial) {
      all.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    } else {
      all.sort((a, b) => a.slug.localeCompare(b.slug));
    }

    const total = all.length;
    const start = (filters.page - 1) * filters.limit;
    return {
      items: all.slice(start, start + filters.limit),
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / filters.limit)),
      },
    };
  },

  getPublishedAttractionBySlug(slug: string, locale: Locale) {
    for (const dest of PILOT_DESTINATIONS) {
      if (dest.cmsStatus !== 'published') continue;
      const attr = dest.attractions.find((a) => a.slug === slug && a.cmsStatus === 'published');
      if (attr) {
        return {
          id: `dev-attr-${attr.slug}`,
          slug: attr.slug,
          destinationSlug: dest.slug,
          attractionKind: attr.kind,
          coordinates: attr.coordinates,
          suggestedDurationMinutes: attr.suggestedDurationMinutes,
          entryFeeVerified: false,
          entryFeeIndianInr: null,
          entryFeeForeignInr: null,
          entryFeeNote:
            locale === 'hi'
              ? 'यात्रा से पूर्व आधिकारिक ASI या राज्य पर्यटन पोर्टल पर प्रवेश शुल्क एवं नियमों की पुष्टि करें।'
              : 'Verify current entry rules and ticket rates on official ASI or state tourism portals before visiting.',
          confidenceLevel: attr.confidenceLevel,
          locale,
          name: locale === 'hi' ? attr.hiName : attr.enName,
          summary: locale === 'hi' ? attr.hiSummary : attr.enSummary,
          visitorGuidance: null,
          accessibilityNote: null,
          openingSchedules: [],
        };
      }
    }
    return null;
  },

  saveTrip(record: StoredTripRecord): void {
    IN_MEMORY_TRIPS.set(record.id, record);
    IN_MEMORY_TRIP_BY_SLUG.set(record.shareSlug, record.id);
  },

  getTripById(id: string): StoredTripRecord | null {
    return IN_MEMORY_TRIPS.get(id) ?? null;
  },

  getTripByShareSlug(slug: string): StoredTripRecord | null {
    const id = IN_MEMORY_TRIP_BY_SLUG.get(slug);
    if (!id) return null;
    return IN_MEMORY_TRIPS.get(id) ?? null;
  },
};
