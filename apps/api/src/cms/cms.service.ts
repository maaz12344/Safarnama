import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CmsTransitionResult, ContentStatus, ContributorRole } from '@safarnama/shared-types';
import {
  canTransitionCmsStatus,
  type CmsTransitionSchema,
  type CreateDestinationCmsSchema,
  type CreateMediaAssetSchema,
  type CreateSourceSchema,
  type UpdateDestinationCmsSchema,
} from '@safarnama/validation';
import { and, desc, eq, max, sql } from 'drizzle-orm';
import type { z } from 'zod';
import { DatabaseService } from '../database/database.service.js';
import * as schema from '../database/schema.js';

type CreateDestinationInput = z.infer<typeof CreateDestinationCmsSchema>;
type UpdateDestinationInput = z.infer<typeof UpdateDestinationCmsSchema>;
type TransitionInput = z.infer<typeof CmsTransitionSchema>;
type CreateSourceInput = z.infer<typeof CreateSourceSchema>;
type CreateMediaAssetInput = z.infer<typeof CreateMediaAssetSchema>;

@Injectable()
export class CmsService {
  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,
  ) {}

  async listDestinations(filters: {
    status?: ContentStatus;
    stateCode?: string;
    page: number;
    limit: number;
  }) {
    const offset = (filters.page - 1) * filters.limit;

    const whereClause = sql`
      WHERE 1 = 1
      ${filters.status ? sql`AND d.cms_status = ${filters.status}` : sql``}
      ${filters.stateCode ? sql`AND s.code = ${filters.stateCode.toUpperCase()}` : sql``}
    `;

    const countRes = await this.database.db.execute<{ total: string }>(sql`
      SELECT COUNT(*)::text AS total
      FROM destinations d
      INNER JOIN states s ON s.id = d.state_id
      ${whereClause}
    `);

    const total = Number(countRes.rows[0]?.total ?? 0);

    const rowsRes = await this.database.db.execute<{
      id: string;
      slug: string;
      state_code: string;
      cms_status: ContentStatus;
      confidence_level: string;
      published_at: Date | null;
      archived_at: Date | null;
      updated_at: Date;
      en_name: string | null;
      hi_name: string | null;
      source_count: number;
    }>(sql`
      SELECT
        d.id,
        d.slug,
        s.code AS state_code,
        d.cms_status,
        d.confidence_level,
        d.published_at,
        d.archived_at,
        d.updated_at,
        MAX(CASE WHEN dt.locale = 'en' THEN dt.name END) AS en_name,
        MAX(CASE WHEN dt.locale = 'hi' THEN dt.name END) AS hi_name,
        COUNT(DISTINCT csl.id)::int AS source_count
      FROM destinations d
      INNER JOIN states s ON s.id = d.state_id
      LEFT JOIN destination_translations dt ON dt.destination_id = d.id
      LEFT JOIN content_source_links csl ON csl.entity_type = 'destination' AND csl.entity_id = d.id
      ${whereClause}
      GROUP BY d.id, s.code
      ORDER BY d.updated_at DESC
      LIMIT ${filters.limit}
      OFFSET ${offset}
    `);

    return {
      items: rowsRes.rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        stateCode: r.state_code,
        cmsStatus: r.cms_status,
        confidenceLevel: r.confidence_level,
        hasEnTranslation: Boolean(r.en_name),
        hasHiTranslation: Boolean(r.hi_name),
        enName: r.en_name,
        hiName: r.hi_name,
        sourceCount: Number(r.source_count ?? 0),
        publishedAt: r.published_at ? new Date(r.published_at).toISOString() : null,
        archivedAt: r.archived_at ? new Date(r.archived_at).toISOString() : null,
        updatedAt: new Date(r.updated_at).toISOString(),
      })),
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / filters.limit)),
      },
    };
  }

  async createDestinationDraft(input: CreateDestinationInput) {
    if (input.suggestedDaysMax < input.suggestedDaysMin) {
      throw new BadRequestException('suggestedDaysMax must be >= suggestedDaysMin.');
    }

    return this.database.db.transaction(async (tx) => {
      const [existingSlug] = await tx
        .select({ id: schema.destinations.id })
        .from(schema.destinations)
        .where(eq(schema.destinations.slug, input.slug));

      if (existingSlug) {
        throw new ConflictException(`Destination slug '${input.slug}' already exists.`);
      }

      const [state] = await tx
        .select({ id: schema.states.id })
        .from(schema.states)
        .where(eq(schema.states.code, input.stateCode));

      if (!state) {
        throw new BadRequestException(`Unknown state/UT code '${input.stateCode}'.`);
      }

      // Duplicate spatial guard: block same-state duplicate within 2 km unless distinctly named
      const nearbyDuplicates = await tx.execute<{ slug: string }>(sql`
        SELECT slug
        FROM destinations
        WHERE state_id = ${state.id}
          AND cms_status <> 'archived'
          AND ST_DWithin(
            coordinates,
            ST_SetSRID(ST_MakePoint(${input.coordinates.lng}, ${input.coordinates.lat}), 4326)::geography,
            2000
          )
        LIMIT 1
      `);
      if (nearbyDuplicates.rows[0]) {
        throw new ConflictException(
          `Potential duplicate destination '${nearbyDuplicates.rows[0].slug}' exists within 2 km in state '${input.stateCode}'.`,
        );
      }

      const [primaryCat] = await tx
        .select({ id: schema.tourismCategories.id })
        .from(schema.tourismCategories)
        .where(eq(schema.tourismCategories.slug, input.primaryCategorySlug));

      if (!primaryCat) {
        throw new BadRequestException(
          `Unknown primary category slug '${input.primaryCategorySlug}'.`,
        );
      }

      const [author] = await tx
        .select({ id: schema.contributors.id, role: schema.contributors.role })
        .from(schema.contributors)
        .where(eq(schema.contributors.handle, input.authorHandle));

      if (!author) {
        throw new BadRequestException(`Contributor '${input.authorHandle}' was not found.`);
      }

      let regionId: string | null = null;
      if (input.regionSlug) {
        const [reg] = await tx
          .select({ id: schema.geographicalRegions.id })
          .from(schema.geographicalRegions)
          .where(eq(schema.geographicalRegions.slug, input.regionSlug));
        regionId = reg?.id ?? null;
      }

      const [created] = await tx
        .insert(schema.destinations)
        .values({
          slug: input.slug,
          stateId: state.id,
          regionId,
          primaryCategoryId: primaryCat.id,
          coordinates: input.coordinates,
          suggestedDaysMin: input.suggestedDaysMin,
          suggestedDaysMax: input.suggestedDaysMax,
          elevationMeters: input.elevationMeters ?? null,
          nearestRailwayStation: input.nearestRailwayStation ?? null,
          nearestAirport: input.nearestAirport ?? null,
          cmsStatus: 'draft',
          confidenceLevel: input.confidenceLevel,
          completenessScore: input.translations.length === 2 ? 70 : 45,
          authorId: author.id,
        })
        .returning();

      if (!created) {
        throw new Error('Failed to create destination draft.');
      }

      for (const tr of input.translations) {
        await tx.insert(schema.destinationTranslations).values({
          destinationId: created.id,
          locale: tr.locale,
          name: tr.name,
          tagline: tr.tagline,
          overview: tr.overview,
          historySummary: tr.historySummary ?? null,
          gettingThere: tr.gettingThere ?? null,
          localEtiquette: tr.localEtiquette ?? null,
          accessibilityInfo: tr.accessibilityInfo ?? null,
          safetyNote: tr.safetyNote ?? null,
          seoTitle: tr.seoTitle ?? null,
          seoDescription: tr.seoDescription ?? null,
          seoKeywords: tr.seoKeywords ?? null,
          translationStatus: 'draft',
        });
      }

      const catSlugs = Array.from(
        new Set([input.primaryCategorySlug, ...(input.categorySlugs ?? [])]),
      );
      for (const catSlug of catSlugs) {
        const [cat] = await tx
          .select({ id: schema.tourismCategories.id })
          .from(schema.tourismCategories)
          .where(eq(schema.tourismCategories.slug, catSlug));
        if (cat) {
          await tx
            .insert(schema.destinationCategories)
            .values({ destinationId: created.id, categoryId: cat.id })
            .onConflictDoNothing();
        }
      }

      for (const sourceId of input.sourceIds ?? []) {
        await tx
          .insert(schema.contentSourceLinks)
          .values({
            entityType: 'destination',
            entityId: created.id,
            sourceId,
            fieldScope: 'all',
          })
          .onConflictDoNothing();
      }

      await tx.insert(schema.contentRevisions).values({
        entityType: 'destination',
        entityId: created.id,
        revisionNumber: 1,
        cmsStatus: 'draft',
        snapshotJson: input,
        changeSummary: input.changeSummary,
        createdById: author.id,
      });

      await tx.insert(schema.editorialAuditLogs).values({
        entityType: 'destination',
        entityId: created.id,
        actorId: author.id,
        actorLabel: input.authorHandle,
        action: 'created',
        fromStatus: null,
        toStatus: 'draft',
        reason: input.changeSummary,
      });

      return {
        id: created.id,
        slug: created.slug,
        cmsStatus: created.cmsStatus,
        revisionNumber: 1,
      };
    });
  }

  async updateDestination(id: string, input: UpdateDestinationInput) {
    return this.database.db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(schema.destinations)
        .where(eq(schema.destinations.id, id));

      if (!existing) {
        throw new NotFoundException(`Destination '${id}' was not found.`);
      }

      const [editor] = await tx
        .select({ id: schema.contributors.id })
        .from(schema.contributors)
        .where(eq(schema.contributors.handle, input.editorHandle));

      if (!editor) {
        throw new BadRequestException(`Contributor '${input.editorHandle}' was not found.`);
      }

      let primaryCategoryId = existing.primaryCategoryId;
      if (input.primaryCategorySlug) {
        const [cat] = await tx
          .select({ id: schema.tourismCategories.id })
          .from(schema.tourismCategories)
          .where(eq(schema.tourismCategories.slug, input.primaryCategorySlug));
        if (!cat) {
          throw new BadRequestException(`Unknown category '${input.primaryCategorySlug}'.`);
        }
        primaryCategoryId = cat.id;
      }

      await tx
        .update(schema.destinations)
        .set({
          primaryCategoryId,
          ...(input.coordinates ? { coordinates: input.coordinates } : {}),
          ...(input.suggestedDaysMin !== undefined
            ? { suggestedDaysMin: input.suggestedDaysMin }
            : {}),
          ...(input.suggestedDaysMax !== undefined
            ? { suggestedDaysMax: input.suggestedDaysMax }
            : {}),
          ...(input.elevationMeters !== undefined
            ? { elevationMeters: input.elevationMeters }
            : {}),
          ...(input.nearestRailwayStation !== undefined
            ? { nearestRailwayStation: input.nearestRailwayStation }
            : {}),
          ...(input.nearestAirport !== undefined ? { nearestAirport: input.nearestAirport } : {}),
          ...(input.confidenceLevel ? { confidenceLevel: input.confidenceLevel } : {}),
          updatedAt: new Date(),
        })
        .where(eq(schema.destinations.id, id));

      for (const tr of input.translations ?? []) {
        await tx
          .insert(schema.destinationTranslations)
          .values({
            destinationId: id,
            locale: tr.locale,
            name: tr.name,
            tagline: tr.tagline,
            overview: tr.overview,
            historySummary: tr.historySummary ?? null,
            gettingThere: tr.gettingThere ?? null,
            localEtiquette: tr.localEtiquette ?? null,
            accessibilityInfo: tr.accessibilityInfo ?? null,
            safetyNote: tr.safetyNote ?? null,
            seoTitle: tr.seoTitle ?? null,
            seoDescription: tr.seoDescription ?? null,
            seoKeywords: tr.seoKeywords ?? null,
            translationStatus: existing.cmsStatus,
          })
          .onConflictDoUpdate({
            target: [
              schema.destinationTranslations.destinationId,
              schema.destinationTranslations.locale,
            ],
            set: {
              name: tr.name,
              tagline: tr.tagline,
              overview: tr.overview,
              historySummary: tr.historySummary ?? null,
              gettingThere: tr.gettingThere ?? null,
              localEtiquette: tr.localEtiquette ?? null,
              accessibilityInfo: tr.accessibilityInfo ?? null,
              safetyNote: tr.safetyNote ?? null,
              seoTitle: tr.seoTitle ?? null,
              seoDescription: tr.seoDescription ?? null,
              seoKeywords: tr.seoKeywords ?? null,
              updatedAt: new Date(),
            },
          });
      }

      const [revStats] = await tx
        .select({ maxRev: max(schema.contentRevisions.revisionNumber) })
        .from(schema.contentRevisions)
        .where(
          and(
            eq(schema.contentRevisions.entityType, 'destination'),
            eq(schema.contentRevisions.entityId, id),
          ),
        );
      const nextRev = Number(revStats?.maxRev ?? 0) + 1;

      await tx.insert(schema.contentRevisions).values({
        entityType: 'destination',
        entityId: id,
        revisionNumber: nextRev,
        cmsStatus: existing.cmsStatus,
        snapshotJson: input,
        changeSummary: input.changeSummary,
        createdById: editor.id,
      });

      await tx.insert(schema.editorialAuditLogs).values({
        entityType: 'destination',
        entityId: id,
        actorId: editor.id,
        actorLabel: input.editorHandle,
        action: 'updated',
        fromStatus: existing.cmsStatus,
        toStatus: existing.cmsStatus,
        reason: input.changeSummary,
      });

      return { id, revisionNumber: nextRev, cmsStatus: existing.cmsStatus };
    });
  }

  async transitionDestinationStatus(
    id: string,
    input: TransitionInput,
  ): Promise<CmsTransitionResult> {
    return this.database.db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(schema.destinations)
        .where(eq(schema.destinations.id, id));

      if (!existing) {
        throw new NotFoundException(`Destination '${id}' was not found.`);
      }

      const fromStatus = existing.cmsStatus;
      const toStatus = input.targetStatus;

      if (!canTransitionCmsStatus(fromStatus, toStatus)) {
        throw new BadRequestException(
          `Invalid CMS transition from '${fromStatus}' to '${toStatus}'.`,
        );
      }

      const [actor] = await tx
        .select({ id: schema.contributors.id, role: schema.contributors.role })
        .from(schema.contributors)
        .where(eq(schema.contributors.handle, input.actorHandle));

      if (!actor) {
        throw new BadRequestException(`Contributor '${input.actorHandle}' was not found.`);
      }

      const reviewerRoles: ContributorRole[] = ['reviewer', 'admin'];
      if ((toStatus === 'approved' || toStatus === 'published') && !reviewerRoles.includes(actor.role)) {
        throw new ForbiddenException(
          `Contributor '${input.actorHandle}' lacks reviewer/admin role required to transition to '${toStatus}'.`,
        );
      }

      if (toStatus === 'published') {
        const sourceLinks = await tx
          .select({ id: schema.contentSourceLinks.id })
          .from(schema.contentSourceLinks)
          .where(
            and(
              eq(schema.contentSourceLinks.entityType, 'destination'),
              eq(schema.contentSourceLinks.entityId, id),
            ),
          );

        if (sourceLinks.length === 0) {
          throw new BadRequestException(
            'Cannot publish destination without at least one verified content source attribution link.',
          );
        }

        const enTranslation = await tx
          .select({ id: schema.destinationTranslations.id })
          .from(schema.destinationTranslations)
          .where(
            and(
              eq(schema.destinationTranslations.destinationId, id),
              eq(schema.destinationTranslations.locale, 'en'),
            ),
          );

        if (enTranslation.length === 0) {
          throw new BadRequestException(
            'Cannot publish destination without an English baseline translation.',
          );
        }
      }

      const now = new Date();
      const nextPublishedAt =
        toStatus === 'published' ? (existing.publishedAt ?? now) : existing.publishedAt;
      const nextArchivedAt = toStatus === 'archived' ? now : toStatus === 'draft' ? null : existing.archivedAt;

      await tx
        .update(schema.destinations)
        .set({
          cmsStatus: toStatus,
          reviewerId:
            toStatus === 'approved' || toStatus === 'published' ? actor.id : existing.reviewerId,
          publishedAt: nextPublishedAt,
          archivedAt: nextArchivedAt,
          updatedAt: now,
        })
        .where(eq(schema.destinations.id, id));

      await tx
        .update(schema.destinationTranslations)
        .set({
          translationStatus: toStatus,
          ...(toStatus === 'published' ? { reviewedById: actor.id, verifiedAt: now } : {}),
          updatedAt: now,
        })
        .where(eq(schema.destinationTranslations.destinationId, id));

      const [revStats] = await tx
        .select({ maxRev: max(schema.contentRevisions.revisionNumber) })
        .from(schema.contentRevisions)
        .where(
          and(
            eq(schema.contentRevisions.entityType, 'destination'),
            eq(schema.contentRevisions.entityId, id),
          ),
        );
      const nextRev = Number(revStats?.maxRev ?? 0) + 1;

      await tx.insert(schema.contentRevisions).values({
        entityType: 'destination',
        entityId: id,
        revisionNumber: nextRev,
        cmsStatus: toStatus,
        snapshotJson: { transition: { fromStatus, toStatus, reason: input.reason } },
        changeSummary: `Status changed: ${fromStatus} -> ${toStatus} (${input.reason})`,
        createdById: actor.id,
      });

      await tx.insert(schema.editorialAuditLogs).values({
        entityType: 'destination',
        entityId: id,
        actorId: actor.id,
        actorLabel: input.actorHandle,
        action: 'status_transition',
        fromStatus,
        toStatus,
        reason: input.reason,
      });

      return {
        entityType: 'destination',
        entityId: id,
        fromStatus,
        toStatus,
        revisionNumber: nextRev,
        publishedAt: nextPublishedAt ? nextPublishedAt.toISOString() : null,
        archivedAt: nextArchivedAt ? nextArchivedAt.toISOString() : null,
      };
    });
  }

  async getDestinationRevisions(id: string) {
    const [revisions, auditLogs] = await Promise.all([
      this.database.db
        .select()
        .from(schema.contentRevisions)
        .where(
          and(
            eq(schema.contentRevisions.entityType, 'destination'),
            eq(schema.contentRevisions.entityId, id),
          ),
        )
        .orderBy(desc(schema.contentRevisions.revisionNumber)),
      this.database.db
        .select()
        .from(schema.editorialAuditLogs)
        .where(
          and(
            eq(schema.editorialAuditLogs.entityType, 'destination'),
            eq(schema.editorialAuditLogs.entityId, id),
          ),
        )
        .orderBy(desc(schema.editorialAuditLogs.createdAt)),
    ]);

    return { revisions, auditLogs };
  }

  async createSource(input: CreateSourceInput) {
    const [created] = await this.database.db
      .insert(schema.contentSources)
      .values({
        title: input.title,
        publisher: input.publisher,
        sourceType: input.sourceType,
        url: input.url ?? null,
        reliabilityTier: input.reliabilityTier,
        notes: input.notes ?? null,
      })
      .returning();

    return created;
  }

  async listSources() {
    return this.database.db
      .select()
      .from(schema.contentSources)
      .orderBy(desc(schema.contentSources.createdAt));
  }

  async createMediaAsset(input: CreateMediaAssetInput) {
    const [license] = await this.database.db
      .select({ id: schema.mediaLicenses.id })
      .from(schema.mediaLicenses)
      .where(eq(schema.mediaLicenses.code, input.licenseCode));

    if (!license) {
      throw new BadRequestException(`Media license '${input.licenseCode}' was not found.`);
    }

    const [created] = await this.database.db
      .insert(schema.mediaAssets)
      .values({
        objectKey: input.objectKey,
        cdnUrl: input.cdnUrl,
        mediaType: input.mediaType,
        mimeType: input.mimeType,
        width: input.width ?? null,
        height: input.height ?? null,
        durationSeconds: input.durationSeconds ?? null,
        byteSize: input.byteSize,
        creatorAttribution: input.creatorAttribution,
        licenseId: license.id,
        sourceId: input.sourceId ?? null,
        altTextEn: input.altTextEn,
        altTextHi: input.altTextHi,
        captionEn: input.captionEn ?? null,
        captionHi: input.captionHi ?? null,
        cmsStatus: 'draft',
      })
      .returning();

    return created;
  }

  async listMediaAssets() {
    return this.database.db
      .select()
      .from(schema.mediaAssets)
      .orderBy(desc(schema.mediaAssets.createdAt));
  }
}
