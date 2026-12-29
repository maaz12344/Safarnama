import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  haversineKm,
  type CreateTripResponseDto,
  type TripBudgetBreakdownDto,
  type TripDayDto,
  type TripPlanDto,
} from '@safarnama/shared-types';
import type { CreateTripSchema, GenerateTripInputSchema, UpdateTripSchema } from '@safarnama/validation';
import { eq } from 'drizzle-orm';
import type { z } from 'zod';
import { DatabaseService } from '../database/database.service.js';
import { DevReferenceStore, isDbUnavailableInDev } from '../database/dev-reference-store.js';
import { tripBudgetItems, tripDays, trips, tripStops } from '../database/schema.js';
import { PILOT_DESTINATIONS } from '../database/seed-data/reference-data.js';
import { BudgetEstimatorService } from './budget-estimator.service.js';
import { RoutePlannerService } from './route-planner.service.js';

type GenerateTripDto = z.infer<typeof GenerateTripInputSchema>;
type CreateTripDto = z.infer<typeof CreateTripSchema>;
type UpdateTripDto = z.infer<typeof UpdateTripSchema>;

function hashOwnerToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

function generateShareSlug(): string {
  return randomBytes(6).toString('base64url').slice(0, 10);
}

function constantTimeHexMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

@Injectable()
export class TripsService {
  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,
    @Inject(RoutePlannerService)
    private readonly routePlanner: RoutePlannerService,
    @Inject(BudgetEstimatorService)
    private readonly budgetEstimator: BudgetEstimatorService,
  ) {}

  async generatePreview(input: GenerateTripDto): Promise<TripPlanDto> {
    const plan = await this.routePlanner.planItinerary(input);
    const benchmarks = plan.orderedDestinations.map(
      (d) => d.dailyBudgetBenchmarksInr?.midrange ?? 4500,
    );

    const budget = this.budgetEstimator.estimateBudget({
      locale: input.locale,
      tier: input.budgetTier,
      travellersCount: input.travellersCount,
      totalDays: plan.days.length,
      totalDistanceKm: plan.totalEstimatedDistanceKm,
      transportPreference: input.transportPreference,
      destinationDailyBenchmarksInr: benchmarks,
    });

    return {
      title: input.title,
      locale: input.locale,
      originLabel: input.originLabel,
      originCoordinates: input.originCoordinates,
      totalDays: plan.days.length,
      travellersCount: input.travellersCount,
      pace: input.pace,
      budgetTier: input.budgetTier,
      transportPreference: input.transportPreference,
      accessibilityRequired: input.accessibilityRequired,
      familyFriendly: input.familyFriendly,
      interests: input.interests,
      orderedDestinationSlugs: plan.orderedDestinationSlugs,
      totalEstimatedDistanceKm: plan.totalEstimatedDistanceKm,
      warnings: plan.warnings,
      days: plan.days,
      budget,
      updatedAt: new Date().toISOString(),
    };
  }

  async create(input: CreateTripDto): Promise<CreateTripResponseDto> {
    const ownerToken = randomBytes(24).toString('hex');
    const ownerTokenHash = hashOwnerToken(ownerToken);
    const shareSlug = generateShareSlug();

    const totalDistanceKm = this.computePlanDistance(input.originCoordinates, input.days);
    const benchmarks = input.orderedDestinationSlugs.map((slug) => {
      const pilot = PILOT_DESTINATIONS.find((p) => p.slug === slug);
      return pilot?.dailyBudgetBenchmarksInr.midrange ?? 4500;
    });

    const budget = this.budgetEstimator.estimateBudget({
      locale: input.locale,
      tier: input.budgetTier,
      travellersCount: input.travellersCount,
      totalDays: input.totalDays,
      totalDistanceKm,
      transportPreference: input.transportPreference,
      destinationDailyBenchmarksInr: benchmarks,
    });

    const nowIso = new Date().toISOString();

    try {
      const createdId = await this.database.db.transaction(async (tx) => {
        const [insertedTrip] = await tx
          .insert(trips)
          .values({
            shareSlug,
            ownerTokenHash,
            title: input.title,
            locale: input.locale,
            originLabel: input.originLabel,
            originCoordinates: input.originCoordinates,
            totalDays: input.totalDays,
            travellersCount: input.travellersCount,
            pace: input.pace,
            budgetTier: input.budgetTier,
            transportPreference: input.transportPreference,
            accessibilityRequired: input.accessibilityRequired,
            familyFriendly: input.familyFriendly,
            interests: input.interests,
            orderedDestinationSlugs: input.orderedDestinationSlugs,
            totalEstimatedDistanceKm: totalDistanceKm,
            warnings: [],
            budgetSnapshot: budget,
          })
          .returning({ id: trips.id });

        if (!insertedTrip) {
          throw new Error('Failed to create trip row');
        }

        for (const day of input.days) {
          const [insertedDay] = await tx
            .insert(tripDays)
            .values({
              tripId: insertedTrip.id,
              dayNumber: day.dayNumber,
              focusDestinationSlug: day.focusDestinationSlug,
              focusDestinationName: day.focusDestinationName,
              summary: day.summary,
              totalActivityHours: Math.round(day.totalActivityHours),
              totalTransitKm: Math.round(day.totalTransitKm),
              paceWarning: day.paceWarning ?? null,
            })
            .returning({ id: tripDays.id });

          if (insertedDay && day.stops.length > 0) {
            await tx.insert(tripStops).values(
              day.stops.map((stop, idx) => ({
                tripDayId: insertedDay.id,
                orderIndex: idx,
                clientStopId: stop.id,
                destinationSlug: stop.destinationSlug,
                attractionSlug: stop.attractionSlug ?? null,
                title: stop.title,
                categoryLabel: stop.categoryLabel,
                coordinates: stop.coordinates,
                estimatedVisitHours: Math.max(1, Math.round(stop.estimatedVisitHours)),
                transitDistanceFromPrevKm: Math.round(stop.transitDistanceFromPrevKm),
                transitMinutesFromPrev: Math.round(stop.transitMinutesFromPrev),
                accessibilityNote: stop.accessibilityNote ?? null,
                isCustom: Boolean(stop.isCustom),
              })),
            );
          }
        }

        await tx.insert(tripBudgetItems).values(
          budget.items.map((item) => ({
            tripId: insertedTrip.id,
            category: item.category,
            labelEn: item.labelEn,
            labelHi: item.labelHi,
            amountInr: item.amountInr,
            assumption: item.assumption,
          })),
        );

        return insertedTrip.id;
      });

      const trip: TripPlanDto = {
        id: createdId,
        shareSlug,
        title: input.title,
        locale: input.locale,
        originLabel: input.originLabel,
        originCoordinates: input.originCoordinates,
        totalDays: input.totalDays,
        travellersCount: input.travellersCount,
        pace: input.pace,
        budgetTier: input.budgetTier,
        transportPreference: input.transportPreference,
        accessibilityRequired: input.accessibilityRequired,
        familyFriendly: input.familyFriendly,
        interests: input.interests,
        orderedDestinationSlugs: input.orderedDestinationSlugs,
        totalEstimatedDistanceKm: totalDistanceKm,
        warnings: [],
        days: input.days,
        budget,
        updatedAt: nowIso,
      };

      return {
        id: createdId,
        shareSlug,
        ownerToken,
        trip,
      };
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        const id = `dev-trip-${randomBytes(6).toString('hex')}`;
        const trip: TripPlanDto = {
          id,
          shareSlug,
          title: input.title,
          locale: input.locale,
          originLabel: input.originLabel,
          originCoordinates: input.originCoordinates,
          totalDays: input.totalDays,
          travellersCount: input.travellersCount,
          pace: input.pace,
          budgetTier: input.budgetTier,
          transportPreference: input.transportPreference,
          accessibilityRequired: input.accessibilityRequired,
          familyFriendly: input.familyFriendly,
          interests: input.interests,
          orderedDestinationSlugs: input.orderedDestinationSlugs,
          totalEstimatedDistanceKm: totalDistanceKm,
          warnings: [],
          days: input.days,
          budget,
          updatedAt: nowIso,
        };
        DevReferenceStore.saveTrip({ id, shareSlug, ownerTokenHash, trip });
        return { id, shareSlug, ownerToken, trip };
      }
      throw error;
    }
  }

  async update(id: string, ownerToken: string | undefined, patch: UpdateTripDto): Promise<TripPlanDto> {
    if (!ownerToken || ownerToken.trim().length < 8) {
      throw new UnauthorizedException('Missing x-trip-owner-token header required to update this itinerary.');
    }
    const providedHash = hashOwnerToken(ownerToken.trim());

    try {
      const [existing] = await this.database.db.select().from(trips).where(eq(trips.id, id)).limit(1);
      if (!existing) {
        throw new NotFoundException(`Trip '${id}' was not found.`);
      }
      if (!constantTimeHexMatch(existing.ownerTokenHash, providedHash)) {
        throw new ForbiddenException('Invalid trip owner token.');
      }

      const nextLocale = patch.locale ?? existing.locale;
      const nextOrigin = patch.originCoordinates ?? existing.originCoordinates;
      const nextSlugs = patch.orderedDestinationSlugs ?? existing.orderedDestinationSlugs;
      const nextDays = patch.days;
      const nextTotalDays = patch.totalDays ?? existing.totalDays;
      const nextTravellers = patch.travellersCount ?? existing.travellersCount;
      const nextTier = patch.budgetTier ?? existing.budgetTier;
      const nextTransport = patch.transportPreference ?? existing.transportPreference;

      const totalDistanceKm = nextDays
        ? this.computePlanDistance(nextOrigin, nextDays)
        : existing.totalEstimatedDistanceKm;

      const benchmarks = nextSlugs.map((slug) => {
        const pilot = PILOT_DESTINATIONS.find((p) => p.slug === slug);
        return pilot?.dailyBudgetBenchmarksInr.midrange ?? 4500;
      });

      const budget = this.budgetEstimator.estimateBudget({
        locale: nextLocale,
        tier: nextTier,
        travellersCount: nextTravellers,
        totalDays: nextTotalDays,
        totalDistanceKm,
        transportPreference: nextTransport,
        destinationDailyBenchmarksInr: benchmarks,
      });

      await this.database.db.transaction(async (tx) => {
        await tx
          .update(trips)
          .set({
            title: patch.title ?? existing.title,
            locale: nextLocale,
            originLabel: patch.originLabel ?? existing.originLabel,
            originCoordinates: nextOrigin,
            totalDays: nextTotalDays,
            travellersCount: nextTravellers,
            pace: patch.pace ?? existing.pace,
            budgetTier: nextTier,
            transportPreference: nextTransport,
            accessibilityRequired: patch.accessibilityRequired ?? existing.accessibilityRequired,
            familyFriendly: patch.familyFriendly ?? existing.familyFriendly,
            interests: patch.interests ?? existing.interests,
            orderedDestinationSlugs: nextSlugs,
            totalEstimatedDistanceKm: totalDistanceKm,
            budgetSnapshot: budget,
            updatedAt: new Date(),
          })
          .where(eq(trips.id, id));

        if (nextDays) {
          await tx.delete(tripDays).where(eq(tripDays.tripId, id));
          for (const day of nextDays) {
            const [insertedDay] = await tx
              .insert(tripDays)
              .values({
                tripId: id,
                dayNumber: day.dayNumber,
                focusDestinationSlug: day.focusDestinationSlug,
                focusDestinationName: day.focusDestinationName,
                summary: day.summary,
                totalActivityHours: Math.round(day.totalActivityHours),
                totalTransitKm: Math.round(day.totalTransitKm),
                paceWarning: day.paceWarning ?? null,
              })
              .returning({ id: tripDays.id });

            if (insertedDay && day.stops.length > 0) {
              await tx.insert(tripStops).values(
                day.stops.map((stop, idx) => ({
                  tripDayId: insertedDay.id,
                  orderIndex: idx,
                  clientStopId: stop.id,
                  destinationSlug: stop.destinationSlug,
                  attractionSlug: stop.attractionSlug ?? null,
                  title: stop.title,
                  categoryLabel: stop.categoryLabel,
                  coordinates: stop.coordinates,
                  estimatedVisitHours: Math.max(1, Math.round(stop.estimatedVisitHours)),
                  transitDistanceFromPrevKm: Math.round(stop.transitDistanceFromPrevKm),
                  transitMinutesFromPrev: Math.round(stop.transitMinutesFromPrev),
                  accessibilityNote: stop.accessibilityNote ?? null,
                  isCustom: Boolean(stop.isCustom),
                })),
              );
            }
          }
        }
      });

      return this.getByShareSlug(existing.shareSlug);
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        const stored = DevReferenceStore.getTripById(id);
        if (!stored) {
          throw new NotFoundException(`Trip '${id}' was not found.`);
        }
        if (!constantTimeHexMatch(stored.ownerTokenHash, providedHash)) {
          throw new ForbiddenException('Invalid trip owner token.');
        }

        const nextDays = patch.days ?? stored.trip.days;
        const nextOrigin = patch.originCoordinates ?? stored.trip.originCoordinates;
        const nextSlugs = patch.orderedDestinationSlugs ?? stored.trip.orderedDestinationSlugs;
        const nextTotalDays = patch.totalDays ?? stored.trip.totalDays;
        const nextTravellers = patch.travellersCount ?? stored.trip.travellersCount;
        const nextTier = patch.budgetTier ?? stored.trip.budgetTier;
        const nextTransport = patch.transportPreference ?? stored.trip.transportPreference;
        const nextLocale = patch.locale ?? stored.trip.locale;
        const totalDistanceKm = this.computePlanDistance(nextOrigin, nextDays);

        const budget = this.budgetEstimator.estimateBudget({
          locale: nextLocale,
          tier: nextTier,
          travellersCount: nextTravellers,
          totalDays: nextTotalDays,
          totalDistanceKm,
          transportPreference: nextTransport,
        });

        const updated: TripPlanDto = {
          ...stored.trip,
          title: patch.title ?? stored.trip.title,
          locale: nextLocale,
          originLabel: patch.originLabel ?? stored.trip.originLabel,
          originCoordinates: nextOrigin,
          totalDays: nextTotalDays,
          travellersCount: nextTravellers,
          pace: patch.pace ?? stored.trip.pace,
          budgetTier: nextTier,
          transportPreference: nextTransport,
          accessibilityRequired: patch.accessibilityRequired ?? stored.trip.accessibilityRequired,
          familyFriendly: patch.familyFriendly ?? stored.trip.familyFriendly,
          interests: patch.interests ?? stored.trip.interests,
          orderedDestinationSlugs: nextSlugs,
          totalEstimatedDistanceKm: totalDistanceKm,
          days: nextDays,
          budget,
          updatedAt: new Date().toISOString(),
        };

        DevReferenceStore.saveTrip({
          ...stored,
          trip: updated,
        });
        return updated;
      }
      throw error;
    }
  }

  async getByShareSlug(shareSlug: string): Promise<TripPlanDto> {
    try {
      const [row] = await this.database.db
        .select()
        .from(trips)
        .where(eq(trips.shareSlug, shareSlug))
        .limit(1);

      if (!row) {
        throw new NotFoundException(`Shared itinerary '${shareSlug}' was not found.`);
      }

      const dayRows = await this.database.db
        .select()
        .from(tripDays)
        .where(eq(tripDays.tripId, row.id));

      dayRows.sort((a, b) => a.dayNumber - b.dayNumber);

      const days: TripDayDto[] = [];
      for (const day of dayRows) {
        const stopsRows = await this.database.db
          .select()
          .from(tripStops)
          .where(eq(tripStops.tripDayId, day.id));
        stopsRows.sort((a, b) => a.orderIndex - b.orderIndex);

        days.push({
          dayNumber: day.dayNumber,
          focusDestinationSlug: day.focusDestinationSlug,
          focusDestinationName: day.focusDestinationName,
          summary: day.summary,
          totalActivityHours: day.totalActivityHours,
          totalTransitKm: day.totalTransitKm,
          paceWarning: day.paceWarning,
          stops: stopsRows.map((s) => ({
            id: s.clientStopId,
            orderIndex: s.orderIndex,
            destinationSlug: s.destinationSlug,
            attractionSlug: s.attractionSlug,
            title: s.title,
            categoryLabel: s.categoryLabel,
            coordinates: s.coordinates,
            estimatedVisitHours: s.estimatedVisitHours,
            transitDistanceFromPrevKm: s.transitDistanceFromPrevKm,
            transitMinutesFromPrev: s.transitMinutesFromPrev,
            accessibilityNote: s.accessibilityNote,
            isCustom: s.isCustom,
          })),
        });
      }

      // Note: ownerTokenHash is explicitly excluded from returned DTO
      return {
        id: row.id,
        shareSlug: row.shareSlug,
        title: row.title,
        locale: row.locale,
        originLabel: row.originLabel,
        originCoordinates: row.originCoordinates,
        totalDays: row.totalDays,
        travellersCount: row.travellersCount,
        pace: row.pace,
        budgetTier: row.budgetTier,
        transportPreference: row.transportPreference,
        accessibilityRequired: row.accessibilityRequired,
        familyFriendly: row.familyFriendly,
        interests: row.interests,
        orderedDestinationSlugs: row.orderedDestinationSlugs,
        totalEstimatedDistanceKm: row.totalEstimatedDistanceKm,
        warnings: Array.isArray(row.warnings) ? (row.warnings as string[]) : [],
        days,
        budget: row.budgetSnapshot as TripBudgetBreakdownDto,
        updatedAt: row.updatedAt.toISOString(),
      };
    } catch (error) {
      if (isDbUnavailableInDev(error)) {
        const stored = DevReferenceStore.getTripByShareSlug(shareSlug);
        if (!stored) {
          throw new NotFoundException(`Shared itinerary '${shareSlug}' was not found.`);
        }
        return stored.trip;
      }
      throw error;
    }
  }

  private computePlanDistance(origin: { lat: number; lng: number }, days: TripDayDto[]): number {
    let total = 0;
    let prev = origin;
    for (const day of days) {
      for (const stop of day.stops) {
        total += Math.round(haversineKm(prev, stop.coordinates) * 1.25);
        prev = stop.coordinates;
      }
    }
    return total;
  }
}
