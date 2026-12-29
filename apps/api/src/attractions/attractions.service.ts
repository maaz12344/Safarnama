import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AttractionKind,
  AttractionSummaryDto,
  ConfidenceLevel,
  Locale,
  PaginatedResult,
} from '@safarnama/shared-types';
import { sql } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service.js';
import { DevReferenceStore, isDbUnavailableInDev } from '../database/dev-reference-store.js';

export interface AttractionFilters {
  locale: Locale;
  destinationSlug?: string;
  stateCode?: string;
  kind?: AttractionKind;
  q?: string;
  lat?: number;
  lng?: number;
  radiusKm: number;
  page: number;
  limit: number;
}

interface AttractionRow extends Record<string, unknown> {
  id: string;
  slug: string;
  destination_slug: string;
  attraction_kind: AttractionKind;
  lat: number;
  lng: number;
  distance_km?: number;
  suggested_duration_minutes: number | null;
  entry_fee_verified: boolean;
  entry_fee_indian_inr: number | null;
  entry_fee_foreign_inr: number | null;
  confidence_level: ConfidenceLevel;
  name: string;
  summary: string;
}

@Injectable()
export class AttractionsService {
  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,
  ) {}

  async listPublished(filters: AttractionFilters): Promise<PaginatedResult<AttractionSummaryDto>> {
    try {
      const offset = (filters.page - 1) * filters.limit;
      const hasSpatialFilter = filters.lat !== undefined && filters.lng !== undefined;
      const radiusMeters = filters.radiusKm * 1000;
      const likePattern = filters.q?.trim() ? `%${filters.q.trim()}%` : null;

      const whereClause = sql`
        WHERE a.cms_status = 'published' AND d.cms_status = 'published'
        ${filters.destinationSlug ? sql`AND d.slug = ${filters.destinationSlug}` : sql``}
        ${filters.stateCode ? sql`AND s.code = ${filters.stateCode}` : sql``}
        ${filters.kind ? sql`AND a.attraction_kind = ${filters.kind}` : sql``}
        ${
          hasSpatialFilter
            ? sql`AND ST_DWithin(
                a.coordinates,
                ST_SetSRID(ST_MakePoint(${filters.lng}, ${filters.lat}), 4326)::geography,
                ${radiusMeters}
              )`
            : sql``
        }
        ${
          likePattern
            ? sql`AND (
                COALESCE(tr_pref.name, tr_en.name) ILIKE ${likePattern}
                OR COALESCE(tr_pref.summary, tr_en.summary) ILIKE ${likePattern}
              )`
            : sql``
        }
      `;

      const countRes = await this.database.db.execute<{ total: string }>(sql`
        SELECT COUNT(*)::text AS total
        FROM attractions a
        INNER JOIN destinations d ON d.id = a.destination_id
        INNER JOIN states s ON s.id = d.state_id
        LEFT JOIN attraction_translations tr_pref
          ON tr_pref.attraction_id = a.id AND tr_pref.locale = ${filters.locale} AND tr_pref.translation_status = 'published'
        LEFT JOIN attraction_translations tr_en
          ON tr_en.attraction_id = a.id AND tr_en.locale = 'en' AND tr_en.translation_status = 'published'
        ${whereClause}
      `);

      const total = Number(countRes.rows[0]?.total ?? 0);

      const rowsRes = await this.database.db.execute<AttractionRow>(sql`
        SELECT
          a.id,
          a.slug,
          d.slug AS destination_slug,
          a.attraction_kind,
          ST_Y(a.coordinates::geometry) AS lat,
          ST_X(a.coordinates::geometry) AS lng,
          ${
            hasSpatialFilter
              ? sql`ROUND((ST_Distance(a.coordinates, ST_SetSRID(ST_MakePoint(${filters.lng}, ${filters.lat}), 4326)::geography) / 1000.0)::numeric, 2)::float8 AS distance_km,`
              : sql``
          }
          a.suggested_duration_minutes,
          a.entry_fee_verified,
          a.entry_fee_indian_inr,
          a.entry_fee_foreign_inr,
          a.confidence_level,
          COALESCE(tr_pref.name, tr_en.name) AS name,
          COALESCE(tr_pref.summary, tr_en.summary) AS summary
        FROM attractions a
        INNER JOIN destinations d ON d.id = a.destination_id
        INNER JOIN states s ON s.id = d.state_id
        LEFT JOIN attraction_translations tr_pref
          ON tr_pref.attraction_id = a.id AND tr_pref.locale = ${filters.locale} AND tr_pref.translation_status = 'published'
        LEFT JOIN attraction_translations tr_en
          ON tr_en.attraction_id = a.id AND tr_en.locale = 'en' AND tr_en.translation_status = 'published'
        ${whereClause}
        ${hasSpatialFilter ? sql`ORDER BY distance_km ASC` : sql`ORDER BY a.slug ASC`}
        LIMIT ${filters.limit}
        OFFSET ${offset}
      `);

      return {
        items: rowsRes.rows.map((row) => ({
          id: row.id,
          slug: row.slug,
          destinationSlug: row.destination_slug,
          attractionKind: row.attraction_kind,
          coordinates: { lat: Number(row.lat), lng: Number(row.lng) },
          ...(row.distance_km !== undefined ? { distanceKm: Number(row.distance_km) } : {}),
          suggestedDurationMinutes: row.suggested_duration_minutes,
          entryFeeVerified: Boolean(row.entry_fee_verified),
          entryFeeIndianInr: row.entry_fee_indian_inr,
          entryFeeForeignInr: row.entry_fee_foreign_inr,
          confidenceLevel: row.confidence_level,
          locale: filters.locale,
          name: row.name,
          summary: row.summary,
        })),
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / filters.limit)),
        },
      };
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        return DevReferenceStore.listPublishedAttractions(filters);
      }
      throw error;
    }
  }

  async getPublishedBySlug(slug: string, locale: Locale) {
    try {
      const res = await this.database.db.execute<
        AttractionRow & {
          entry_fee_note_en: string | null;
          entry_fee_note_hi: string | null;
          visitor_guidance: string | null;
          accessibility_note: string | null;
        }
      >(sql`
        SELECT
          a.id,
          a.slug,
          d.slug AS destination_slug,
          a.attraction_kind,
          ST_Y(a.coordinates::geometry) AS lat,
          ST_X(a.coordinates::geometry) AS lng,
          a.suggested_duration_minutes,
          a.entry_fee_verified,
          a.entry_fee_indian_inr,
          a.entry_fee_foreign_inr,
          a.entry_fee_note_en,
          a.entry_fee_note_hi,
          a.confidence_level,
          COALESCE(tr_pref.name, tr_en.name) AS name,
          COALESCE(tr_pref.summary, tr_en.summary) AS summary,
          COALESCE(tr_pref.visitor_guidance, tr_en.visitor_guidance) AS visitor_guidance,
          COALESCE(tr_pref.accessibility_note, tr_en.accessibility_note) AS accessibility_note
        FROM attractions a
        INNER JOIN destinations d ON d.id = a.destination_id
        LEFT JOIN attraction_translations tr_pref
          ON tr_pref.attraction_id = a.id AND tr_pref.locale = ${locale} AND tr_pref.translation_status = 'published'
        LEFT JOIN attraction_translations tr_en
          ON tr_en.attraction_id = a.id AND tr_en.locale = 'en' AND tr_en.translation_status = 'published'
        WHERE a.slug = ${slug} AND a.cms_status = 'published' AND d.cms_status = 'published'
        LIMIT 1
      `);

      const row = res.rows[0];
      if (!row) {
        throw new NotFoundException(`Published attraction '${slug}' was not found.`);
      }

      const schedulesRes = await this.database.db.execute<{
        season_label_en: string;
        season_label_hi: string;
        opens_at: string | null;
        closes_at: string | null;
        visitor_guidance_en: string;
        visitor_guidance_hi: string;
      }>(sql`
        SELECT season_label_en, season_label_hi, opens_at, closes_at, visitor_guidance_en, visitor_guidance_hi
        FROM opening_schedules
        WHERE entity_type = 'attraction' AND entity_id = ${row.id}
      `);

      return {
        id: row.id,
        slug: row.slug,
        destinationSlug: row.destination_slug,
        attractionKind: row.attraction_kind,
        coordinates: { lat: Number(row.lat), lng: Number(row.lng) },
        suggestedDurationMinutes: row.suggested_duration_minutes,
        entryFeeVerified: Boolean(row.entry_fee_verified),
        entryFeeIndianInr: row.entry_fee_indian_inr,
        entryFeeForeignInr: row.entry_fee_foreign_inr,
        entryFeeNote: locale === 'hi' ? row.entry_fee_note_hi : row.entry_fee_note_en,
        confidenceLevel: row.confidence_level,
        locale,
        name: row.name,
        summary: row.summary,
        visitorGuidance: row.visitor_guidance,
        accessibilityNote: row.accessibility_note,
        openingSchedules: schedulesRes.rows,
      };
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        const found = DevReferenceStore.getPublishedAttractionBySlug(slug, locale);
        if (!found) {
          throw new NotFoundException(`Published attraction '${slug}' was not found.`);
        }
        return found;
      }
      throw error;
    }
  }
}
