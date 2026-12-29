import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  IndianRegion,
  PaginatedResult,
  StateSummaryDto,
  TerritoryType,
  TourismCategoryDto,
} from '@safarnama/shared-types';
import { sql } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service.js';
import { DevReferenceStore, isDbUnavailableInDev } from '../database/dev-reference-store.js';

export interface StateQueryFilters {
  type?: TerritoryType;
  region?: IndianRegion;
  q?: string;
  page: number;
  limit: number;
}

interface StateRow extends Record<string, unknown> {
  id: string;
  code: string;
  territory_type: TerritoryType;
  region: IndianRegion;
  name_en: string;
  name_hi: string;
  capital_en: string;
  capital_hi: string;
  highlights_en?: string | null;
  highlights_hi?: string | null;
  lat: number;
  lng: number;
  published_count: number;
}

@Injectable()
export class GeographyService {
  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,
  ) {}

  async listStates(filters: StateQueryFilters): Promise<PaginatedResult<StateSummaryDto>> {
    try {
      const offset = (filters.page - 1) * filters.limit;
      const likePattern = filters.q ? `%${filters.q.trim()}%` : null;

      const whereClause = sql`
        WHERE 1 = 1
        ${filters.type ? sql`AND s.territory_type = ${filters.type}` : sql``}
        ${filters.region ? sql`AND s.region = ${filters.region}` : sql``}
        ${
          likePattern
            ? sql`AND (
                s.name_en ILIKE ${likePattern}
                OR s.name_hi ILIKE ${likePattern}
                OR s.capital_en ILIKE ${likePattern}
                OR s.code ILIKE ${likePattern}
              )`
            : sql``
        }
      `;

      const countRes = await this.database.db.execute<{ total: string }>(sql`
        SELECT COUNT(*)::text AS total
        FROM states s
        ${whereClause}
      `);
      const total = Number(countRes.rows[0]?.total ?? 0);

      const rowsRes = await this.database.db.execute<StateRow>(sql`
        SELECT
          s.id,
          s.code,
          s.territory_type,
          s.region,
          s.name_en,
          s.name_hi,
          s.capital_en,
          s.capital_hi,
          s.highlights_en,
          s.highlights_hi,
          ST_Y(s.centroid::geometry) AS lat,
          ST_X(s.centroid::geometry) AS lng,
          COALESCE(COUNT(d.id) FILTER (WHERE d.cms_status = 'published'), 0)::int AS published_count
        FROM states s
        LEFT JOIN destinations d ON d.state_id = s.id
        ${whereClause}
        GROUP BY s.id
        ORDER BY s.territory_type ASC, s.name_en ASC
        LIMIT ${filters.limit}
        OFFSET ${offset}
      `);

      const items: StateSummaryDto[] = rowsRes.rows.map((row) => ({
        id: row.id,
        code: row.code,
        territoryType: row.territory_type,
        region: row.region,
        nameEn: row.name_en,
        nameHi: row.name_hi,
        capitalEn: row.capital_en,
        capitalHi: row.capital_hi,
        highlightsEn: row.highlights_en ?? null,
        highlightsHi: row.highlights_hi ?? null,
        centroid: { lat: Number(row.lat), lng: Number(row.lng) },
        publishedDestinationCount: Number(row.published_count ?? 0),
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
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        return DevReferenceStore.listStates(filters);
      }
      throw error;
    }
  }

  async getStateByCode(code: string) {
    try {
      const normalized = code.trim().toUpperCase();
      const res = await this.database.db.execute<
        StateRow & { highlights_en: string | null; highlights_hi: string | null }
      >(sql`
        SELECT
          s.id,
          s.code,
          s.territory_type,
          s.region,
          s.name_en,
          s.name_hi,
          s.capital_en,
          s.capital_hi,
          s.highlights_en,
          s.highlights_hi,
          ST_Y(s.centroid::geometry) AS lat,
          ST_X(s.centroid::geometry) AS lng,
          COALESCE(COUNT(d.id) FILTER (WHERE d.cms_status = 'published'), 0)::int AS published_count
        FROM states s
        LEFT JOIN destinations d ON d.state_id = s.id
        WHERE s.code = ${normalized}
        GROUP BY s.id
        LIMIT 1
      `);

      const row = res.rows[0];
      if (!row) {
        throw new NotFoundException(`State or Union Territory '${normalized}' was not found.`);
      }

      const districtsRes = await this.database.db.execute<{
        id: string;
        slug: string;
        name_en: string;
        name_hi: string;
        lat: number;
        lng: number;
      }>(sql`
        SELECT
          id,
          slug,
          name_en,
          name_hi,
          ST_Y(centroid::geometry) AS lat,
          ST_X(centroid::geometry) AS lng
        FROM districts
        WHERE state_id = ${row.id}
        ORDER BY name_en ASC
      `);

      return {
        id: row.id,
        code: row.code,
        territoryType: row.territory_type,
        region: row.region,
        nameEn: row.name_en,
        nameHi: row.name_hi,
        capitalEn: row.capital_en,
        capitalHi: row.capital_hi,
        highlightsEn: row.highlights_en,
        highlightsHi: row.highlights_hi,
        centroid: { lat: Number(row.lat), lng: Number(row.lng) },
        publishedDestinationCount: Number(row.published_count ?? 0),
        districts: districtsRes.rows.map((d) => ({
          id: d.id,
          slug: d.slug,
          nameEn: d.name_en,
          nameHi: d.name_hi,
          centroid: { lat: Number(d.lat), lng: Number(d.lng) },
        })),
      };
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        const found = DevReferenceStore.getStateByCode(code);
        if (!found) {
          throw new NotFoundException(
            `State or Union Territory '${code.trim().toUpperCase()}' was not found.`,
          );
        }
        return found;
      }
      throw error;
    }
  }

  async listRegions() {
    try {
      const res = await this.database.db.execute<{
        id: string;
        slug: string;
        name_en: string;
        name_hi: string;
        description_en: string | null;
        description_hi: string | null;
      }>(sql`
        SELECT id, slug, name_en, name_hi, description_en, description_hi
        FROM geographical_regions
        ORDER BY name_en ASC
      `);
      return res.rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        nameEn: r.name_en,
        nameHi: r.name_hi,
        descriptionEn: r.description_en,
        descriptionHi: r.description_hi,
      }));
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        return DevReferenceStore.listRegions();
      }
      throw error;
    }
  }

  async listCategories(): Promise<TourismCategoryDto[]> {
    try {
      const res = await this.database.db.execute<{
        id: string;
        slug: string;
        label_en: string;
        label_hi: string;
        description_en: string | null;
        description_hi: string | null;
      }>(sql`
        SELECT id, slug, label_en, label_hi, description_en, description_hi
        FROM tourism_categories
        ORDER BY sort_order ASC, label_en ASC
      `);
      return res.rows.map((c) => ({
        id: c.id,
        slug: c.slug,
        labelEn: c.label_en,
        labelHi: c.label_hi,
        descriptionEn: c.description_en,
        descriptionHi: c.description_hi,
      }));
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        return DevReferenceStore.listCategories();
      }
      throw error;
    }
  }
}
