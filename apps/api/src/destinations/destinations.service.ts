import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AttractionKind,
  ConfidenceLevel,
  ContentStatus,
  DestinationDetailDto,
  DestinationSummaryDto,
  Locale,
  PaginatedResult,
} from '@safarnama/shared-types';
import { sql } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service.js';
import { DevReferenceStore, isDbUnavailableInDev } from '../database/dev-reference-store.js';
import { PILOT_DESTINATIONS } from '../database/seed-data/reference-data.js';

export interface DestinationFilters {
  locale: Locale;
  stateCode?: string;
  category?: string;
  region?: string;
  season?: 'winter' | 'summer' | 'monsoon';
  q?: string;
  minLat?: number;
  minLng?: number;
  maxLat?: number;
  maxLng?: number;
  page: number;
  limit: number;
}

export interface NearbyDestinationFilters {
  lat: number;
  lng: number;
  radiusKm: number;
  limit: number;
  locale: Locale;
  excludeSlug?: string;
}

interface DestinationListRow extends Record<string, unknown> {
  id: string;
  slug: string;
  state_code: string;
  state_name_en: string;
  state_name_hi: string;
  region_name_en: string | null;
  primary_category_slug: string;
  lat: number;
  lng: number;
  distance_km?: number;
  suggested_days_min: number;
  suggested_days_max: number;
  confidence_level: ConfidenceLevel;
  cms_status: ContentStatus;
  published_at: Date | string | null;
  name: string;
  tagline: string;
  overview: string;
  hero_image_url: string | null;
  hero_alt_text: string | null;
}

@Injectable()
export class DestinationsService {
  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,
  ) {}

  async listPublished(
    filters: DestinationFilters,
  ): Promise<PaginatedResult<DestinationSummaryDto>> {
    try {
      const offset = (filters.page - 1) * filters.limit;
      const hasBbox =
        filters.minLat !== undefined &&
        filters.minLng !== undefined &&
        filters.maxLat !== undefined &&
        filters.maxLng !== undefined;
      const searchQ = filters.q?.trim();
      const likePattern = searchQ ? `%${searchQ}%` : null;

      const seasonMonths: Record<'winter' | 'summer' | 'monsoon', number[]> = {
        winter: [11, 12, 1, 2],
        summer: [3, 4, 5, 6],
        monsoon: [7, 8, 9],
      };
      const seasonCondition = filters.season
        ? sql`AND EXISTS (
            SELECT 1 FROM seasonal_windows sw
            WHERE sw.destination_id = d.id
              AND sw.suitability IN ('peak', 'pleasant')
              AND (${seasonMonths[filters.season][0]} BETWEEN sw.month_start AND sw.month_end
                   OR ${seasonMonths[filters.season][1]} BETWEEN sw.month_start AND sw.month_end
                   OR (sw.month_start > sw.month_end AND (${seasonMonths[filters.season][0]} >= sw.month_start OR ${seasonMonths[filters.season][0]} <= sw.month_end)))
          )`
        : sql``;

      const whereClause = sql`
        WHERE d.cms_status = 'published'
        ${filters.stateCode ? sql`AND s.code = ${filters.stateCode}` : sql``}
        ${filters.region ? sql`AND r.slug = ${filters.region}` : sql``}
        ${
          filters.category
            ? sql`AND EXISTS (
                SELECT 1 FROM destination_categories dc
                INNER JOIN tourism_categories tc ON tc.id = dc.category_id
                WHERE dc.destination_id = d.id AND tc.slug = ${filters.category}
              )`
            : sql``
        }
        ${seasonCondition}
        ${
          hasBbox
            ? sql`AND ST_Intersects(
                d.coordinates::geometry,
                ST_MakeEnvelope(${filters.minLng}, ${filters.minLat}, ${filters.maxLng}, ${filters.maxLat}, 4326)
              )`
            : sql``
        }
        ${
          searchQ && likePattern
            ? sql`AND (
                COALESCE(tr_pref.name, tr_en.name) ILIKE ${likePattern}
                OR COALESCE(tr_pref.tagline, tr_en.tagline) ILIKE ${likePattern}
                OR COALESCE(tr_pref.overview, tr_en.overview) ILIKE ${likePattern}
                OR (
                  ${filters.locale} = 'en' AND
                  to_tsvector('english', coalesce(tr_en.name, '') || ' ' || coalesce(tr_en.tagline, '') || ' ' || coalesce(tr_en.overview, ''))
                  @@ websearch_to_tsquery('english', ${searchQ})
                )
              )`
            : sql``
        }
      `;

      const countRes = await this.database.db.execute<{ total: string }>(sql`
        SELECT COUNT(DISTINCT d.id)::text AS total
        FROM destinations d
        INNER JOIN states s ON s.id = d.state_id
        LEFT JOIN geographical_regions r ON r.id = d.region_id
        LEFT JOIN destination_translations tr_pref
          ON tr_pref.destination_id = d.id AND tr_pref.locale = ${filters.locale} AND tr_pref.translation_status = 'published'
        LEFT JOIN destination_translations tr_en
          ON tr_en.destination_id = d.id AND tr_en.locale = 'en' AND tr_en.translation_status = 'published'
        ${whereClause}
      `);

      const total = Number(countRes.rows[0]?.total ?? 0);

      const rowsRes = await this.database.db.execute<DestinationListRow>(sql`
        SELECT
          d.id,
          d.slug,
          s.code AS state_code,
          s.name_en AS state_name_en,
          s.name_hi AS state_name_hi,
          r.name_en AS region_name_en,
          pc.slug AS primary_category_slug,
          ST_Y(d.coordinates::geometry) AS lat,
          ST_X(d.coordinates::geometry) AS lng,
          d.suggested_days_min,
          d.suggested_days_max,
          d.confidence_level,
          d.cms_status,
          d.published_at,
          COALESCE(tr_pref.name, tr_en.name) AS name,
          COALESCE(tr_pref.tagline, tr_en.tagline) AS tagline,
          COALESCE(tr_pref.overview, tr_en.overview) AS overview,
          hero.cdn_url AS hero_image_url,
          CASE WHEN ${filters.locale} = 'hi' THEN hero.alt_text_hi ELSE hero.alt_text_en END AS hero_alt_text
        FROM destinations d
        INNER JOIN states s ON s.id = d.state_id
        INNER JOIN tourism_categories pc ON pc.id = d.primary_category_id
        LEFT JOIN geographical_regions r ON r.id = d.region_id
        LEFT JOIN destination_translations tr_pref
          ON tr_pref.destination_id = d.id AND tr_pref.locale = ${filters.locale} AND tr_pref.translation_status = 'published'
        LEFT JOIN destination_translations tr_en
          ON tr_en.destination_id = d.id AND tr_en.locale = 'en' AND tr_en.translation_status = 'published'
        LEFT JOIN LATERAL (
          SELECT ma.cdn_url, ma.alt_text_en, ma.alt_text_hi
          FROM destination_media dm
          INNER JOIN media_assets ma ON ma.id = dm.media_asset_id
          WHERE dm.destination_id = d.id AND dm.role = 'hero'
          ORDER BY dm.sort_order ASC
          LIMIT 1
        ) hero ON true
        ${whereClause}
        ORDER BY d.published_at DESC NULLS LAST, d.slug ASC
        LIMIT ${filters.limit}
        OFFSET ${offset}
      `);

      return {
        items: rowsRes.rows.map((row) => this.mapSummaryRow(row, filters.locale)),
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / filters.limit)),
        },
      };
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        return DevReferenceStore.listPublishedDestinations(filters);
      }
      throw error;
    }
  }

  async findNearby(filters: NearbyDestinationFilters): Promise<DestinationSummaryDto[]> {
    try {
      const radiusMeters = filters.radiusKm * 1000;
      const rowsRes = await this.database.db.execute<DestinationListRow>(sql`
        SELECT
          d.id,
          d.slug,
          s.code AS state_code,
          s.name_en AS state_name_en,
          s.name_hi AS state_name_hi,
          r.name_en AS region_name_en,
          pc.slug AS primary_category_slug,
          ST_Y(d.coordinates::geometry) AS lat,
          ST_X(d.coordinates::geometry) AS lng,
          ROUND((ST_Distance(d.coordinates, ST_SetSRID(ST_MakePoint(${filters.lng}, ${filters.lat}), 4326)::geography) / 1000.0)::numeric, 2)::float8 AS distance_km,
          d.suggested_days_min,
          d.suggested_days_max,
          d.confidence_level,
          d.cms_status,
          d.published_at,
          COALESCE(tr_pref.name, tr_en.name) AS name,
          COALESCE(tr_pref.tagline, tr_en.tagline) AS tagline,
          COALESCE(tr_pref.overview, tr_en.overview) AS overview,
          hero.cdn_url AS hero_image_url,
          CASE WHEN ${filters.locale} = 'hi' THEN hero.alt_text_hi ELSE hero.alt_text_en END AS hero_alt_text
        FROM destinations d
        INNER JOIN states s ON s.id = d.state_id
        INNER JOIN tourism_categories pc ON pc.id = d.primary_category_id
        LEFT JOIN geographical_regions r ON r.id = d.region_id
        LEFT JOIN destination_translations tr_pref
          ON tr_pref.destination_id = d.id AND tr_pref.locale = ${filters.locale} AND tr_pref.translation_status = 'published'
        LEFT JOIN destination_translations tr_en
          ON tr_en.destination_id = d.id AND tr_en.locale = 'en' AND tr_en.translation_status = 'published'
        LEFT JOIN LATERAL (
          SELECT ma.cdn_url, ma.alt_text_en, ma.alt_text_hi
          FROM destination_media dm
          INNER JOIN media_assets ma ON ma.id = dm.media_asset_id
          WHERE dm.destination_id = d.id AND dm.role = 'hero'
          ORDER BY dm.sort_order ASC
          LIMIT 1
        ) hero ON true
        WHERE d.cms_status = 'published'
          AND ST_DWithin(
            d.coordinates,
            ST_SetSRID(ST_MakePoint(${filters.lng}, ${filters.lat}), 4326)::geography,
            ${radiusMeters}
          )
          ${filters.excludeSlug ? sql`AND d.slug <> ${filters.excludeSlug}` : sql``}
        ORDER BY distance_km ASC
        LIMIT ${filters.limit}
      `);

      return rowsRes.rows.map((row) => this.mapSummaryRow(row, filters.locale));
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        return DevReferenceStore.findNearbyDestinations(filters);
      }
      throw error;
    }
  }

  async getPublishedBySlug(slug: string, locale: Locale): Promise<DestinationDetailDto> {
    try {
      const destRes = await this.database.db.execute<
        DestinationListRow & {
          elevation_meters: number | null;
          nearest_railway_station: string | null;
          nearest_airport: string | null;
          history_summary: string | null;
          getting_there: string | null;
          local_etiquette: string | null;
          accessibility_info: string | null;
          safety_note: string | null;
          seo_title: string | null;
          seo_description: string | null;
          resolved_locale: Locale;
        }
      >(sql`
        SELECT
          d.id,
          d.slug,
          s.code AS state_code,
          s.name_en AS state_name_en,
          s.name_hi AS state_name_hi,
          r.name_en AS region_name_en,
          pc.slug AS primary_category_slug,
          ST_Y(d.coordinates::geometry) AS lat,
          ST_X(d.coordinates::geometry) AS lng,
          d.suggested_days_min,
          d.suggested_days_max,
          d.elevation_meters,
          d.nearest_railway_station,
          d.nearest_airport,
          d.confidence_level,
          d.cms_status,
          d.published_at,
          COALESCE(tr_pref.locale, tr_en.locale) AS resolved_locale,
          COALESCE(tr_pref.name, tr_en.name) AS name,
          COALESCE(tr_pref.tagline, tr_en.tagline) AS tagline,
          COALESCE(tr_pref.overview, tr_en.overview) AS overview,
          COALESCE(tr_pref.history_summary, tr_en.history_summary) AS history_summary,
          COALESCE(tr_pref.getting_there, tr_en.getting_there) AS getting_there,
          COALESCE(tr_pref.local_etiquette, tr_en.local_etiquette) AS local_etiquette,
          COALESCE(tr_pref.accessibility_info, tr_en.accessibility_info) AS accessibility_info,
          COALESCE(tr_pref.safety_note, tr_en.safety_note) AS safety_note,
          COALESCE(tr_pref.seo_title, tr_en.seo_title) AS seo_title,
          COALESCE(tr_pref.seo_description, tr_en.seo_description) AS seo_description,
          hero.cdn_url AS hero_image_url,
          CASE WHEN ${locale} = 'hi' THEN hero.alt_text_hi ELSE hero.alt_text_en END AS hero_alt_text
        FROM destinations d
        INNER JOIN states s ON s.id = d.state_id
        INNER JOIN tourism_categories pc ON pc.id = d.primary_category_id
        LEFT JOIN geographical_regions r ON r.id = d.region_id
        LEFT JOIN destination_translations tr_pref
          ON tr_pref.destination_id = d.id AND tr_pref.locale = ${locale} AND tr_pref.translation_status = 'published'
        LEFT JOIN destination_translations tr_en
          ON tr_en.destination_id = d.id AND tr_en.locale = 'en' AND tr_en.translation_status = 'published'
        LEFT JOIN LATERAL (
          SELECT ma.cdn_url, ma.alt_text_en, ma.alt_text_hi
          FROM destination_media dm
          INNER JOIN media_assets ma ON ma.id = dm.media_asset_id
          WHERE dm.destination_id = d.id AND dm.role = 'hero'
          ORDER BY dm.sort_order ASC
          LIMIT 1
        ) hero ON true
        WHERE d.slug = ${slug} AND d.cms_status = 'published'
        LIMIT 1
      `);

      const row = destRes.rows[0];
      if (!row) {
        throw new NotFoundException(`Published destination '${slug}' was not found.`);
      }

      const [
        categoriesRes,
        mediaRes,
        attractionsRes,
        experiencesRes,
        festivalsRes,
        cuisinesRes,
        seasonsRes,
        relatedRes,
        sourcesRes,
      ] = await Promise.all([
        this.database.db.execute<{ slug: string; label_en: string; label_hi: string }>(sql`
          SELECT tc.slug, tc.label_en, tc.label_hi
          FROM destination_categories dc
          INNER JOIN tourism_categories tc ON tc.id = dc.category_id
          WHERE dc.destination_id = ${row.id}
          ORDER BY tc.sort_order ASC
        `),
        this.database.db.execute<{
          cdn_url: string;
          media_type: string;
          role: string;
          creator_attribution: string;
          license_code: string;
          alt_text_en: string;
          alt_text_hi: string;
        }>(sql`
          SELECT ma.cdn_url, ma.media_type, dm.role, ma.creator_attribution, ml.code AS license_code, ma.alt_text_en, ma.alt_text_hi
          FROM destination_media dm
          INNER JOIN media_assets ma ON ma.id = dm.media_asset_id
          INNER JOIN media_licenses ml ON ml.id = ma.license_id
          WHERE dm.destination_id = ${row.id} AND ma.cms_status = 'published'
          ORDER BY dm.sort_order ASC
        `),
        this.database.db.execute<{
          id: string;
          slug: string;
          attraction_kind: AttractionKind;
          lat: number;
          lng: number;
          suggested_duration_minutes: number | null;
          entry_fee_verified: boolean;
          entry_fee_indian_inr: number | null;
          entry_fee_foreign_inr: number | null;
          confidence_level: ConfidenceLevel;
          name: string;
          summary: string;
        }>(sql`
          SELECT
            a.id,
            a.slug,
            a.attraction_kind,
            ST_Y(a.coordinates::geometry) AS lat,
            ST_X(a.coordinates::geometry) AS lng,
            a.suggested_duration_minutes,
            a.entry_fee_verified,
            a.entry_fee_indian_inr,
            a.entry_fee_foreign_inr,
            a.confidence_level,
            COALESCE(at_pref.name, at_en.name) AS name,
            COALESCE(at_pref.summary, at_en.summary) AS summary
          FROM attractions a
          LEFT JOIN attraction_translations at_pref
            ON at_pref.attraction_id = a.id AND at_pref.locale = ${locale} AND at_pref.translation_status = 'published'
          LEFT JOIN attraction_translations at_en
            ON at_en.attraction_id = a.id AND at_en.locale = 'en' AND at_en.translation_status = 'published'
          WHERE a.destination_id = ${row.id} AND a.cms_status = 'published'
          ORDER BY a.slug ASC
        `),
        this.database.db.execute<{
          slug: string;
          experience_kind: string;
          duration_minutes: number | null;
          title: string;
          description: string;
          safety_guidance: string | null;
        }>(sql`
          SELECT
            e.slug,
            e.experience_kind,
            e.duration_minutes,
            COALESCE(et_pref.title, et_en.title) AS title,
            COALESCE(et_pref.description, et_en.description) AS description,
            COALESCE(et_pref.safety_guidance, et_en.safety_guidance) AS safety_guidance
          FROM experiences e
          LEFT JOIN experience_translations et_pref
            ON et_pref.experience_id = e.id AND et_pref.locale = ${locale} AND et_pref.translation_status = 'published'
          LEFT JOIN experience_translations et_en
            ON et_en.experience_id = e.id AND et_en.locale = 'en' AND et_en.translation_status = 'published'
          WHERE e.destination_id = ${row.id} AND e.cms_status = 'published'
        `),
        this.database.db.execute<{
          slug: string;
          typical_months: number[];
          name: string;
          significance: string;
          visitor_etiquette: string | null;
        }>(sql`
          SELECT
            f.slug,
            f.typical_months,
            COALESCE(ft_pref.name, ft_en.name) AS name,
            COALESCE(ft_pref.significance, ft_en.significance) AS significance,
            COALESCE(ft_pref.visitor_etiquette, ft_en.visitor_etiquette) AS visitor_etiquette
          FROM festivals f
          LEFT JOIN festival_translations ft_pref
            ON ft_pref.festival_id = f.id AND ft_pref.locale = ${locale} AND ft_pref.translation_status = 'published'
          LEFT JOIN festival_translations ft_en
            ON ft_en.festival_id = f.id AND ft_en.locale = 'en' AND ft_en.translation_status = 'published'
          WHERE f.destination_id = ${row.id} AND f.cms_status = 'published'
        `),
        this.database.db.execute<{
          slug: string;
          course_type: string;
          dietary_classification: string;
          dish_name: string;
          description: string;
          where_commonly_found: string | null;
        }>(sql`
          SELECT
            lc.slug,
            lc.course_type,
            lc.dietary_classification,
            COALESCE(ct_pref.dish_name, ct_en.dish_name) AS dish_name,
            COALESCE(ct_pref.description, ct_en.description) AS description,
            COALESCE(ct_pref.where_commonly_found, ct_en.where_commonly_found) AS where_commonly_found
          FROM local_cuisines lc
          LEFT JOIN local_cuisine_translations ct_pref
            ON ct_pref.cuisine_id = lc.id AND ct_pref.locale = ${locale} AND ct_pref.translation_status = 'published'
          LEFT JOIN local_cuisine_translations ct_en
            ON ct_en.cuisine_id = lc.id AND ct_en.locale = 'en' AND ct_en.translation_status = 'published'
          WHERE lc.destination_id = ${row.id} AND lc.cms_status = 'published'
        `),
        this.database.db.execute<{
          month_start: number;
          month_end: number;
          suitability: string;
          summary_en: string;
          summary_hi: string;
        }>(sql`
          SELECT month_start, month_end, suitability, summary_en, summary_hi
          FROM seasonal_windows
          WHERE destination_id = ${row.id}
          ORDER BY month_start ASC
        `),
        this.database.db.execute<{
          slug: string;
          relationship_type: string;
          approx_distance_km: number | null;
          name: string;
        }>(sql`
          SELECT
            td.slug,
            rd.relationship_type,
            rd.approx_distance_km,
            COALESCE(tr_pref.name, tr_en.name) AS name
          FROM related_destinations rd
          INNER JOIN destinations td ON td.id = rd.target_destination_id AND td.cms_status = 'published'
          LEFT JOIN destination_translations tr_pref
            ON tr_pref.destination_id = td.id AND tr_pref.locale = ${locale} AND tr_pref.translation_status = 'published'
          LEFT JOIN destination_translations tr_en
            ON tr_en.destination_id = td.id AND tr_en.locale = 'en' AND tr_en.translation_status = 'published'
          WHERE rd.source_destination_id = ${row.id}
          ORDER BY rd.sort_order ASC
        `),
        this.database.db.execute<{
          title: string;
          publisher: string;
          source_type: string;
          url: string | null;
          reliability_tier: string;
        }>(sql`
          SELECT cs.title, cs.publisher, cs.source_type, cs.url, cs.reliability_tier
          FROM content_source_links csl
          INNER JOIN content_sources cs ON cs.id = csl.source_id
          WHERE csl.entity_type = 'destination' AND csl.entity_id = ${row.id}
        `),
      ]);

      const seedMeta = PILOT_DESTINATIONS.find((p) => p.slug === row.slug);

      return {
        ...this.mapSummaryRow(row, row.resolved_locale),
        translationFallback: row.resolved_locale !== locale,
        elevationMeters: row.elevation_meters,
        nearestRailwayStation: row.nearest_railway_station,
        nearestAirport: row.nearest_airport,
        historySummary: row.history_summary,
        gettingThere: row.getting_there,
        localEtiquette: row.local_etiquette,
        accessibilityInfo: row.accessibility_info,
        safetyNote: row.safety_note,
        seo: {
          title: row.seo_title,
          description: row.seo_description,
        },
        categories: categoriesRes.rows,
        media: mediaRes.rows,
        attractions: attractionsRes.rows.map((a) => ({
          id: a.id,
          slug: a.slug,
          destinationSlug: row.slug,
          attractionKind: a.attraction_kind,
          coordinates: { lat: Number(a.lat), lng: Number(a.lng) },
          suggestedDurationMinutes: a.suggested_duration_minutes,
          entryFeeVerified: Boolean(a.entry_fee_verified),
          entryFeeIndianInr: a.entry_fee_indian_inr,
          entryFeeForeignInr: a.entry_fee_foreign_inr,
          confidenceLevel: a.confidence_level,
          locale: row.resolved_locale,
          name: a.name,
          summary: a.summary,
        })),
        experiences: experiencesRes.rows.map((e) => ({
          slug: e.slug,
          experienceKind: e.experience_kind,
          durationMinutes: e.duration_minutes,
          title: e.title,
          description: e.description,
          safetyGuidance: e.safety_guidance,
        })),
        festivals: festivalsRes.rows.map((f) => ({
          slug: f.slug,
          typicalMonths: f.typical_months,
          name: f.name,
          significance: f.significance,
          visitorEtiquette: f.visitor_etiquette,
        })),
        cuisines: cuisinesRes.rows.map((c) => ({
          slug: c.slug,
          courseType: c.course_type,
          dietaryClassification: c.dietary_classification,
          dishName: c.dish_name,
          description: c.description,
          whereCommonlyFound: c.where_commonly_found,
        })),
        seasonalWindows: seasonsRes.rows,
        relatedDestinations: relatedRes.rows,
        sources: sourcesRes.rows,
        ...(seedMeta
          ? {
              dailyBudgetBenchmarksInr: {
                budget: seedMeta.dailyBudgetBenchmarksInr.budget,
                midrange: seedMeta.dailyBudgetBenchmarksInr.midrange,
                comfort: seedMeta.dailyBudgetBenchmarksInr.comfort,
                note:
                  locale === 'hi'
                    ? seedMeta.dailyBudgetBenchmarksInr.noteHi
                    : seedMeta.dailyBudgetBenchmarksInr.noteEn,
              },
            }
          : {}),
      };
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        const found = DevReferenceStore.getPublishedDestinationBySlug(slug, locale);
        if (!found) {
          throw new NotFoundException(`Published destination '${slug}' was not found.`);
        }
        return found;
      }
      throw error;
    }
  }

  private mapSummaryRow(row: DestinationListRow, locale: Locale): DestinationSummaryDto {
    const seedMeta = PILOT_DESTINATIONS.find((p) => p.slug === row.slug);
    return {
      id: row.id,
      slug: row.slug,
      stateCode: row.state_code,
      stateNameEn: row.state_name_en,
      stateNameHi: row.state_name_hi,
      regionNameEn: row.region_name_en,
      primaryCategorySlug: row.primary_category_slug,
      ...(seedMeta ? { categorySlugs: [...seedMeta.categorySlugs] } : {}),
      coordinates: { lat: Number(row.lat), lng: Number(row.lng) },
      ...(row.distance_km !== undefined ? { distanceKm: Number(row.distance_km) } : {}),
      suggestedDaysMin: Number(row.suggested_days_min),
      suggestedDaysMax: Number(row.suggested_days_max),
      ...(seedMeta
        ? {
            bestSeasonLabel:
              locale === 'hi' ? seedMeta.bestSeasonLabelHi : seedMeta.bestSeasonLabelEn,
            isHiddenGem: seedMeta.isHiddenGem,
            hasVirtual3D: seedMeta.hasVirtual3D,
          }
        : {}),
      confidenceLevel: row.confidence_level,
      cmsStatus: row.cms_status,
      publishedAt: row.published_at ? new Date(row.published_at).toISOString() : null,
      locale,
      name: row.name,
      tagline: row.tagline,
      overview: row.overview,
      heroImageUrl: row.hero_image_url,
      heroAltText: row.hero_alt_text,
    };
  }
}
