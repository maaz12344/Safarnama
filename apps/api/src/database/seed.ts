import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { getApiEnv } from '../config/env.js';
import * as schema from './schema.js';
import {
  ALL_14_CATEGORIES,
  ALL_36_STATES_AND_UTS,
  GEOGRAPHICAL_REGIONS,
  PILOT_DESTINATIONS,
} from './seed-data/reference-data.js';

export async function seedDatabase(): Promise<void> {
  const env = getApiEnv();
  const pool = new Pool({ connectionString: env.DATABASE_URL, connectionTimeoutMillis: 4000 });
  const db = drizzle(pool, { schema });

  try {
    await db.transaction(async (tx) => {
      // 1. Country: India
      await tx
        .insert(schema.countries)
        .values({ isoCode: 'IN', nameEn: 'India', nameHi: 'भारत' })
        .onConflictDoNothing({ target: schema.countries.isoCode });

      const [india] = await tx
        .select({ id: schema.countries.id })
        .from(schema.countries)
        .where(eq(schema.countries.isoCode, 'IN'));

      if (!india) {
        throw new Error('Failed to resolve India country row');
      }

      // 2. All 28 States + 8 Union Territories (idempotent upsert)
      const stateIdByCode = new Map<string, string>();
      for (const st of ALL_36_STATES_AND_UTS) {
        const [upserted] = await tx
          .insert(schema.states)
          .values({
            countryId: india.id,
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
          })
          .onConflictDoUpdate({
            target: schema.states.code,
            set: {
              territoryType: st.territoryType,
              region: st.region,
              nameEn: st.nameEn,
              nameHi: st.nameHi,
              capitalEn: st.capitalEn,
              capitalHi: st.capitalHi,
              highlightsEn: st.highlightsEn,
              highlightsHi: st.highlightsHi,
              centroid: st.centroid,
              updatedAt: sql`now()`,
            },
          })
          .returning({ id: schema.states.id });

        if (upserted) {
          stateIdByCode.set(st.code, upserted.id);
        }
      }

      // 3. 14 Tourism Categories
      const categoryIdBySlug = new Map<string, string>();
      for (const cat of ALL_14_CATEGORIES) {
        const [upserted] = await tx
          .insert(schema.tourismCategories)
          .values(cat)
          .onConflictDoUpdate({
            target: schema.tourismCategories.slug,
            set: {
              labelEn: cat.labelEn,
              labelHi: cat.labelHi,
              descriptionEn: cat.descriptionEn,
              descriptionHi: cat.descriptionHi,
              sortOrder: cat.sortOrder,
            },
          })
          .returning({ id: schema.tourismCategories.id });

        if (upserted) {
          categoryIdBySlug.set(cat.slug, upserted.id);
        }
      }

      // 4. 8 Geographical Regions
      const regionIdBySlug = new Map<string, string>();
      for (const reg of GEOGRAPHICAL_REGIONS) {
        const [upserted] = await tx
          .insert(schema.geographicalRegions)
          .values(reg)
          .onConflictDoUpdate({
            target: schema.geographicalRegions.slug,
            set: {
              nameEn: reg.nameEn,
              nameHi: reg.nameHi,
              descriptionEn: reg.descriptionEn,
              descriptionHi: reg.descriptionHi,
            },
          })
          .returning({ id: schema.geographicalRegions.id });

        if (upserted) {
          regionIdBySlug.set(reg.slug, upserted.id);
        }
      }

      // 5. Configurable Editorial Roles
      const [author] = await tx
        .insert(schema.contributors)
        .values({
          handle: 'editorial-desk',
          displayName: 'Safarnama Editorial Desk',
          role: 'editor',
        })
        .onConflictDoUpdate({
          target: schema.contributors.handle,
          set: { displayName: 'Safarnama Editorial Desk' },
        })
        .returning({ id: schema.contributors.id });

      const [reviewer] = await tx
        .insert(schema.contributors)
        .values({
          handle: 'editorial-review',
          displayName: 'Safarnama Verification Desk',
          role: 'reviewer',
        })
        .onConflictDoUpdate({
          target: schema.contributors.handle,
          set: { displayName: 'Safarnama Verification Desk' },
        })
        .returning({ id: schema.contributors.id });

      // 6. Media Licenses & Reference Sources
      const [commissionedLicense] = await tx
        .insert(schema.mediaLicenses)
        .values({
          code: 'COMMISSIONED-SAFARNAMA',
          title: 'Safarnama Pilot Curated Asset',
          attributionTemplate: 'Safarnama Editorial Asset Library',
          commercialAllowed: true,
          shareAlikeRequired: false,
        })
        .onConflictDoUpdate({
          target: schema.mediaLicenses.code,
          set: { title: 'Safarnama Pilot Curated Asset' },
        })
        .returning({ id: schema.mediaLicenses.id });

      await tx
        .insert(schema.mediaLicenses)
        .values([
          {
            code: 'CC-BY-SA-4.0',
            title: 'Creative Commons Attribution-ShareAlike 4.0',
            attributionTemplate: '{creator} / {source} (CC BY-SA 4.0)',
            commercialAllowed: true,
            shareAlikeRequired: true,
          },
          {
            code: 'GOV-OPEN-INDIA',
            title: 'Government Open Data License - India',
            attributionTemplate: '{source} (GODL-India)',
            commercialAllowed: true,
            shareAlikeRequired: false,
          },
        ])
        .onConflictDoNothing({ target: schema.mediaLicenses.code });

      const existingSource = await tx
        .select({ id: schema.contentSources.id })
        .from(schema.contentSources)
        .where(eq(schema.contentSources.title, 'UNESCO World Heritage List — India Properties'));

      let unescoSourceId = existingSource[0]?.id;
      if (!unescoSourceId) {
        const [insertedSource] = await tx
          .insert(schema.contentSources)
          .values({
            title: 'UNESCO World Heritage List — India Properties',
            publisher: 'UNESCO World Heritage Centre',
            sourceType: 'unesco',
            url: 'https://whc.unesco.org/en/statesparties/in',
            reliabilityTier: 'official',
            notes: 'Reference authority for World Heritage inscription status and site provenance.',
          })
          .returning({ id: schema.contentSources.id });
        unescoSourceId = insertedSource?.id;
      }

      const destIdBySlug = new Map<string, string>();

      // 7. Pilot Verified Destinations (idempotent by slug)
      for (const pilot of PILOT_DESTINATIONS) {
        const stateId = stateIdByCode.get(pilot.stateCode);
        const primaryCategoryId = categoryIdBySlug.get(pilot.primaryCategorySlug);
        const regionId = regionIdBySlug.get(pilot.regionSlug);

        if (!stateId || !primaryCategoryId || !commissionedLicense || !author || !reviewer) {
          continue;
        }

        const now = new Date();
        const [dest] = await tx
          .insert(schema.destinations)
          .values({
            slug: pilot.slug,
            stateId,
            regionId: regionId ?? null,
            primaryCategoryId,
            coordinates: pilot.coordinates,
            suggestedDaysMin: pilot.suggestedDaysMin,
            suggestedDaysMax: pilot.suggestedDaysMax,
            elevationMeters: pilot.elevationMeters,
            nearestRailwayStation: pilot.nearestRailwayStation,
            nearestAirport: pilot.nearestAirport,
            cmsStatus: pilot.cmsStatus,
            confidenceLevel: pilot.confidenceLevel,
            completenessScore: pilot.cmsStatus === 'published' ? 92 : 40,
            authorId: author.id,
            reviewerId: pilot.cmsStatus === 'published' ? reviewer.id : null,
            publishedAt: pilot.cmsStatus === 'published' ? now : null,
          })
          .onConflictDoNothing({ target: schema.destinations.slug })
          .returning({ id: schema.destinations.id });

        if (!dest) {
          const [existingDest] = await tx
            .select({ id: schema.destinations.id })
            .from(schema.destinations)
            .where(eq(schema.destinations.slug, pilot.slug));
          if (existingDest) {
            destIdBySlug.set(pilot.slug, existingDest.id);
          }
          continue;
        }

        destIdBySlug.set(pilot.slug, dest.id);

        // Bilingual Translations
        await tx.insert(schema.destinationTranslations).values([
          {
            destinationId: dest.id,
            locale: 'en',
            name: pilot.en.name,
            tagline: pilot.en.tagline,
            overview: pilot.en.overview,
            historySummary: pilot.en.historySummary,
            gettingThere: pilot.en.gettingThere,
            localEtiquette: pilot.en.localEtiquette,
            accessibilityInfo: pilot.en.accessibilityInfo,
            safetyNote: pilot.en.safetyNote,
            seoTitle: `${pilot.en.name} Travel Guide & Heritage | Safarnama`,
            seoDescription: pilot.en.tagline,
            translationStatus: pilot.cmsStatus,
            reviewedById: pilot.cmsStatus === 'published' ? reviewer.id : null,
            verifiedAt: pilot.cmsStatus === 'published' ? now : null,
          },
          {
            destinationId: dest.id,
            locale: 'hi',
            name: pilot.hi.name,
            tagline: pilot.hi.tagline,
            overview: pilot.hi.overview,
            historySummary: pilot.hi.historySummary,
            gettingThere: pilot.hi.gettingThere,
            localEtiquette: pilot.hi.localEtiquette,
            accessibilityInfo: pilot.hi.accessibilityInfo,
            safetyNote: pilot.hi.safetyNote,
            seoTitle: `${pilot.hi.name} यात्रा मार्गदर्शिका | सफ़रनामा`,
            seoDescription: pilot.hi.tagline,
            translationStatus: pilot.cmsStatus,
            reviewedById: pilot.cmsStatus === 'published' ? reviewer.id : null,
            verifiedAt: pilot.cmsStatus === 'published' ? now : null,
          },
        ]);

        // Categories
        for (const catSlug of pilot.categorySlugs) {
          const catId = categoryIdBySlug.get(catSlug);
          if (catId) {
            await tx
              .insert(schema.destinationCategories)
              .values({ destinationId: dest.id, categoryId: catId })
              .onConflictDoNothing();
          }
        }

        // Hero Media
        const [heroMedia] = await tx
          .insert(schema.mediaAssets)
          .values({
            objectKey: pilot.heroImageObjectKey,
            cdnUrl: pilot.heroImageUrl,
            mediaType: 'image',
            mimeType: 'image/jpeg',
            byteSize: 256000,
            creatorAttribution: 'Safarnama Editorial Asset Library',
            licenseId: commissionedLicense.id,
            sourceId: unescoSourceId ?? null,
            altTextEn: pilot.heroAltEn,
            altTextHi: pilot.heroAltHi,
            cmsStatus: pilot.cmsStatus,
          })
          .onConflictDoNothing({ target: schema.mediaAssets.objectKey })
          .returning({ id: schema.mediaAssets.id });

        if (heroMedia) {
          await tx
            .insert(schema.destinationMedia)
            .values({
              destinationId: dest.id,
              mediaAssetId: heroMedia.id,
              role: 'hero',
              sortOrder: 0,
            })
            .onConflictDoNothing();
        }

        // Source Link
        if (unescoSourceId) {
          await tx
            .insert(schema.contentSourceLinks)
            .values({
              entityType: 'destination',
              entityId: dest.id,
              sourceId: unescoSourceId,
              fieldScope: 'all',
              confidenceNote:
                'Seeded initial pilot dossier; ticket fees and opening timings intentionally left unverified until live institutional check.',
            })
            .onConflictDoNothing();
        }

        // Initial Revision #1 & Audit Log
        await tx.insert(schema.contentRevisions).values({
          entityType: 'destination',
          entityId: dest.id,
          revisionNumber: 1,
          cmsStatus: pilot.cmsStatus,
          snapshotJson: pilot,
          changeSummary: 'Initial verified pilot seed record',
          createdById: author.id,
        });

        await tx.insert(schema.editorialAuditLogs).values({
          entityType: 'destination',
          entityId: dest.id,
          actorId: author.id,
          actorLabel: 'editorial-desk',
          action: 'created',
          fromStatus: null,
          toStatus: pilot.cmsStatus,
          reason: 'Initial database seed',
        });

        // Attractions & Subtype Profiles (no fabricated fees/hours!)
        for (const attr of pilot.attractions) {
          const [insertedAttr] = await tx
            .insert(schema.attractions)
            .values({
              destinationId: dest.id,
              slug: attr.slug,
              attractionKind: attr.kind,
              coordinates: attr.coordinates,
              suggestedDurationMinutes: attr.suggestedDurationMinutes,
              entryFeeVerified: false,
              entryFeeIndianInr: null,
              entryFeeForeignInr: null,
              entryFeeNoteEn:
                'Verify current entry rules and ticket rates on official ASI or state tourism portals before visiting.',
              entryFeeNoteHi:
                'यात्रा से पूर्व आधिकारिक ASI या राज्य पर्यटन पोर्टल पर प्रवेश शुल्क एवं नियमों की पुष्टि करें।',
              cmsStatus: attr.cmsStatus,
              confidenceLevel: attr.confidenceLevel,
              authorId: author.id,
              reviewerId: attr.cmsStatus === 'published' ? reviewer.id : null,
              publishedAt: attr.cmsStatus === 'published' ? now : null,
            })
            .onConflictDoNothing({ target: schema.attractions.slug })
            .returning({ id: schema.attractions.id });

          if (!insertedAttr) {
            continue;
          }

          await tx.insert(schema.attractionTranslations).values([
            {
              attractionId: insertedAttr.id,
              locale: 'en',
              name: attr.enName,
              summary: attr.enSummary,
              translationStatus: attr.cmsStatus,
            },
            {
              attractionId: insertedAttr.id,
              locale: 'hi',
              name: attr.hiName,
              summary: attr.hiSummary,
              translationStatus: attr.cmsStatus,
            },
          ]);

          if (attr.heritage) {
            await tx.insert(schema.attractionHeritageProfiles).values({
              attractionId: insertedAttr.id,
              dynastyOrPeriod: attr.heritage.dynastyOrPeriod,
              constructionEra: attr.heritage.constructionEra,
              unescoStatus: attr.heritage.unescoStatus,
              architecturalStyle: attr.heritage.architecturalStyle,
            });
          }
          if (attr.spiritual) {
            await tx.insert(schema.attractionSpiritualProfiles).values({
              attractionId: insertedAttr.id,
              tradition: attr.spiritual.tradition,
              primaryDeityOrFigure: attr.spiritual.primaryDeityOrFigure,
            });
          }
          if (attr.wildlife) {
            await tx.insert(schema.attractionWildlifeProfiles).values({
              attractionId: insertedAttr.id,
              designation: attr.wildlife.designation,
              flagshipSpeciesEn: attr.wildlife.flagshipSpeciesEn,
              flagshipSpeciesHi: attr.wildlife.flagshipSpeciesHi,
              safariBookingAuthority: attr.wildlife.safariBookingAuthority,
            });
          }

          await tx.insert(schema.openingSchedules).values({
            entityType: 'attraction',
            entityId: insertedAttr.id,
            seasonLabelEn: 'Standard Visitor Advisory',
            seasonLabelHi: 'मानक दर्शक दिशानिर्देश',
            opensAt: null,
            closesAt: null,
            visitorGuidanceEn:
              'Opening hours vary seasonally; verify current official hours with the managing trust or ASI circle.',
            visitorGuidanceHi:
              'खुलने का समय मौसम के अनुसार बदल सकता है; कृपया आधिकारिक प्रबंधन या ASI कार्यालय से पुष्टि करें।',
            sourceId: unescoSourceId ?? null,
          });
        }

        // Experiences
        for (const exp of pilot.experiences) {
          const [insertedExp] = await tx
            .insert(schema.experiences)
            .values({
              destinationId: dest.id,
              slug: exp.slug,
              experienceKind: exp.experienceKind,
              durationMinutes: exp.durationMinutes,
              cmsStatus: pilot.cmsStatus,
              confidenceLevel: pilot.confidenceLevel,
              publishedAt: pilot.cmsStatus === 'published' ? now : null,
            })
            .onConflictDoNothing({ target: schema.experiences.slug })
            .returning({ id: schema.experiences.id });

          if (insertedExp) {
            await tx.insert(schema.experienceTranslations).values([
              {
                experienceId: insertedExp.id,
                locale: 'en',
                title: exp.enTitle,
                description: exp.enDescription,
                safetyGuidance: exp.enSafetyGuidance,
                translationStatus: pilot.cmsStatus,
              },
              {
                experienceId: insertedExp.id,
                locale: 'hi',
                title: exp.hiTitle,
                description: exp.hiDescription,
                safetyGuidance: exp.hiSafetyGuidance,
                translationStatus: pilot.cmsStatus,
              },
            ]);
          }
        }

        // Festivals
        for (const fest of pilot.festivals) {
          const [insertedFest] = await tx
            .insert(schema.festivals)
            .values({
              stateId,
              destinationId: dest.id,
              slug: fest.slug,
              typicalMonths: fest.typicalMonths,
              cmsStatus: pilot.cmsStatus,
              confidenceLevel: pilot.confidenceLevel,
              publishedAt: pilot.cmsStatus === 'published' ? now : null,
            })
            .onConflictDoNothing({ target: schema.festivals.slug })
            .returning({ id: schema.festivals.id });

          if (insertedFest) {
            await tx.insert(schema.festivalTranslations).values([
              {
                festivalId: insertedFest.id,
                locale: 'en',
                name: fest.enName,
                significance: fest.enSignificance,
                visitorEtiquette: fest.enVisitorEtiquette,
                translationStatus: pilot.cmsStatus,
              },
              {
                festivalId: insertedFest.id,
                locale: 'hi',
                name: fest.hiName,
                significance: fest.hiSignificance,
                visitorEtiquette: fest.hiVisitorEtiquette,
                translationStatus: pilot.cmsStatus,
              },
            ]);
          }
        }

        // Local Cuisines
        for (const dish of pilot.cuisines) {
          const [insertedCuisine] = await tx
            .insert(schema.localCuisines)
            .values({
              stateId,
              destinationId: dest.id,
              slug: dish.slug,
              courseType: dish.courseType,
              dietaryClassification: dish.dietaryClassification,
              cmsStatus: pilot.cmsStatus,
              publishedAt: pilot.cmsStatus === 'published' ? now : null,
            })
            .onConflictDoNothing({ target: schema.localCuisines.slug })
            .returning({ id: schema.localCuisines.id });

          if (insertedCuisine) {
            await tx.insert(schema.localCuisineTranslations).values([
              {
                cuisineId: insertedCuisine.id,
                locale: 'en',
                dishName: dish.enDishName,
                description: dish.enDescription,
                whereCommonlyFound: dish.enWhereFound,
                translationStatus: pilot.cmsStatus,
              },
              {
                cuisineId: insertedCuisine.id,
                locale: 'hi',
                dishName: dish.hiDishName,
                description: dish.hiDescription,
                whereCommonlyFound: dish.hiWhereFound,
                translationStatus: pilot.cmsStatus,
              },
            ]);
          }
        }

        // Seasonal Windows
        for (const sw of pilot.seasonalWindows) {
          await tx.insert(schema.seasonalWindows).values({
            destinationId: dest.id,
            monthStart: sw.monthStart,
            monthEnd: sw.monthEnd,
            suitability: sw.suitability,
            summaryEn: sw.enSummary,
            summaryHi: sw.hiSummary,
          });
        }
      }

      // 8. Related Destinations links
      for (const pilot of PILOT_DESTINATIONS) {
        const sourceId = destIdBySlug.get(pilot.slug);
        if (!sourceId) continue;
        for (const [idx, rel] of pilot.relatedSlugs.entries()) {
          const targetId = destIdBySlug.get(rel.targetSlug);
          if (!targetId) continue;
          await tx
            .insert(schema.relatedDestinations)
            .values({
              sourceDestinationId: sourceId,
              targetDestinationId: targetId,
              relationshipType: rel.relationshipType,
              approxDistanceKm: rel.approxDistanceKm,
              sortOrder: idx,
            })
            .onConflictDoNothing();
        }
      }
    });

    console.info(
      `[db:seed] Seeded ${ALL_36_STATES_AND_UTS.length} states/UTs, ${ALL_14_CATEGORIES.length} categories, ${GEOGRAPHICAL_REGIONS.length} regions, and ${PILOT_DESTINATIONS.length} pilot destinations cleanly.`,
    );
  } finally {
    await pool.end();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase().catch((err) => {
    console.error('[db:seed] Seeding failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
