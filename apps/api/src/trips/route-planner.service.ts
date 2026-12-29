import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  haversineKm,
  type DestinationDetailDto,
  type GeoPoint,
  type Locale,
  type TransportPreference,
  type TravelPace,
  type TripDayDto,
  type TripStopDto,
} from '@safarnama/shared-types';
import { DestinationsService } from '../destinations/destinations.service.js';
import { MapsService } from '../maps/maps.service.js';

export interface RoutePlanInput {
  title: string;
  locale: Locale;
  originLabel: string;
  originCoordinates: GeoPoint;
  destinationSlugs: string[];
  totalDays: number;
  travellersCount: number;
  pace: TravelPace;
  transportPreference: TransportPreference;
  accessibilityRequired: boolean;
  familyFriendly: boolean;
  interests: string[];
}

export interface PlannedRouteResult {
  orderedDestinationSlugs: string[];
  orderedDestinations: DestinationDetailDto[];
  days: TripDayDto[];
  totalEstimatedDistanceKm: number;
  warnings: string[];
}

const PACE_LIMITS: Record<TravelPace, { maxHoursPerDay: number; targetStopsPerDay: number }> = {
  relaxed: { maxHoursPerDay: 5.5, targetStopsPerDay: 2 },
  balanced: { maxHoursPerDay: 7.5, targetStopsPerDay: 3 },
  active: { maxHoursPerDay: 9.5, targetStopsPerDay: 4 },
};

@Injectable()
export class RoutePlannerService {
  constructor(
    @Inject(DestinationsService)
    private readonly destinationsService: DestinationsService,
    @Inject(MapsService)
    private readonly mapsService: MapsService,
  ) {}

  orderDestinationsGeographically(
    origin: GeoPoint,
    destinations: DestinationDetailDto[],
  ): DestinationDetailDto[] {
    if (destinations.length <= 1) {
      return [...destinations];
    }

    // 1. Nearest-neighbor starting from origin
    const remaining = [...destinations];
    const route: DestinationDetailDto[] = [];
    let current = origin;

    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < remaining.length; i += 1) {
        const candidate = remaining[i]!;
        const d = haversineKm(current, candidate.coordinates);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      const chosen = remaining.splice(bestIdx, 1)[0]!;
      route.push(chosen);
      current = chosen.coordinates;
    }

    // 2. 2-Opt refinement keeping origin fixed
    if (route.length >= 3) {
      let improved = true;
      let guard = 0;
      while (improved && guard < 25) {
        improved = false;
        guard += 1;
        for (let i = 0; i < route.length - 1; i += 1) {
          for (let j = i + 1; j < route.length; j += 1) {
            const currentDist = this.pathDistance(origin, route);
            const swapped = [...route];
            const segment = swapped.slice(i, j + 1).reverse();
            swapped.splice(i, j - i + 1, ...segment);
            if (this.pathDistance(origin, swapped) < currentDist) {
              route.splice(0, route.length, ...swapped);
              improved = true;
            }
          }
        }
      }
    }

    return route;
  }

  private pathDistance(origin: GeoPoint, route: DestinationDetailDto[]): number {
    let total = 0;
    let prev = origin;
    for (const stop of route) {
      total += haversineKm(prev, stop.coordinates);
      prev = stop.coordinates;
    }
    return total;
  }

  async planItinerary(input: RoutePlanInput): Promise<PlannedRouteResult> {
    const uniqueSlugs = Array.from(new Set(input.destinationSlugs));
    if (uniqueSlugs.length === 0) {
      throw new BadRequestException('Select at least one published destination to plan a trip.');
    }

    const fetched = await Promise.all(
      uniqueSlugs.map((slug) => this.destinationsService.getPublishedBySlug(slug, input.locale)),
    );

    const ordered = this.orderDestinationsGeographically(input.originCoordinates, fetched);
    const paceCfg = PACE_LIMITS[input.pace];
    const warnings: string[] = [];

    if (ordered.some((d) => d.slug === 'leh-ladakh')) {
      warnings.push(
        input.locale === 'hi'
          ? 'लेह-लद्दाख के लिए पहले 48 घंटे ऊँचाई अनुकूलन (3,500 मीटर) हेतु हल्की गति आवश्यक है।'
          : 'Leh-Ladakh sits at 3,524 m: reserve Days 1–2 for low-exertion acclimatization before high mountain passes.',
      );
    }

    if (input.totalDays < ordered.length) {
      warnings.push(
        input.locale === 'hi'
          ? `चुने गए ${ordered.length} गंतव्यों के लिए ${input.totalDays} दिन अत्यंत कम हैं; यात्रा के समय की तुलना में अधिक दिन चुनें।`
          : `${input.totalDays} day(s) is tight for ${ordered.length} distinct Indian regions; consider increasing trip duration or trimming stops.`,
      );
    }

    // Allocate days across ordered destinations
    const allocations = this.allocateDays(ordered, input.totalDays);

    const days: TripDayDto[] = [];
    let currentDay = 1;
    let prevAnchor: GeoPoint = input.originCoordinates;
    let totalEstimatedDistanceKm = 0;

    for (let idx = 0; idx < ordered.length; idx += 1) {
      const dest = ordered[idx]!;
      const allocatedDays = allocations[idx] ?? 1;

      const corridor = await this.mapsService.estimateRoute(
        prevAnchor,
        dest.coordinates,
        input.transportPreference,
      );
      totalEstimatedDistanceKm += corridor.distanceKm;

      if (corridor.distanceKm > 550 && input.transportPreference === 'road_self') {
        warnings.push(
          input.locale === 'hi'
            ? `${dest.name} तक का चरण (~${corridor.distanceKm} किमी) एक दिन की सड़क ड्राइव से अधिक है; विश्राम पड़ाव जोड़ें।`
            : `Leg into ${dest.name} (~${corridor.distanceKm} km) exceeds comfortable single-day highway driving; consider rail/flight transit.`,
        );
      }

      // Build pool of candidate stops for this destination (attractions + experiences)
      const candidates: Array<{
        attractionSlug?: string | null;
        title: string;
        categoryLabel: string;
        coordinates: GeoPoint;
        hours: number;
        accessibilityNote?: string | null;
      }> = [];

      for (const attr of dest.attractions) {
        candidates.push({
          attractionSlug: attr.slug,
          title: attr.name,
          categoryLabel: attr.attractionKind.replace(/_/g, ' '),
          coordinates: attr.coordinates,
          hours: Math.max(1, Math.round(((attr.suggestedDurationMinutes ?? 90) / 60) * 2) / 2),
          accessibilityNote: input.accessibilityRequired ? dest.accessibilityInfo : null,
        });
      }

      for (const exp of dest.experiences) {
        candidates.push({
          attractionSlug: null,
          title: exp.title,
          categoryLabel: exp.experienceKind.replace(/_/g, ' '),
          coordinates: dest.coordinates,
          hours: Math.max(1, Math.round(((exp.durationMinutes ?? 90) / 60) * 2) / 2),
          accessibilityNote: exp.safetyGuidance,
        });
      }

      if (candidates.length === 0) {
        candidates.push({
          attractionSlug: null,
          title: dest.name,
          categoryLabel: dest.primaryCategorySlug,
          coordinates: dest.coordinates,
          hours: 2.5,
          accessibilityNote: dest.accessibilityInfo,
        });
      }

      for (let localDay = 0; localDay < allocatedDays; localDay += 1) {
        const isArrivalDay = localDay === 0;
        const stopsSlice: typeof candidates = [];
        const startCursor = localDay * paceCfg.targetStopsPerDay;

        for (let k = 0; k < paceCfg.targetStopsPerDay; k += 1) {
          const picked = candidates[startCursor + k];
          if (picked) {
            stopsSlice.push(picked);
          }
        }

        if (stopsSlice.length === 0 && candidates[localDay % candidates.length]) {
          const fallback = candidates[localDay % candidates.length]!;
          stopsSlice.push({
            ...fallback,
            title:
              input.locale === 'hi'
                ? `${dest.name} स्थानीय भ्रमण एवं पाक कला`
                : `${dest.name} Local Markets & Culinary Exploration`,
            categoryLabel: 'culinary & cultural',
            hours: 2,
          });
        }

        const dayStops: TripStopDto[] = [];
        let localPrev = isArrivalDay ? prevAnchor : dest.coordinates;
        let activityHours = 0;
        let dayTransitKm = 0;

        for (let sIdx = 0; sIdx < stopsSlice.length; sIdx += 1) {
          const item = stopsSlice[sIdx]!;
          const leg =
            isArrivalDay && sIdx === 0
              ? corridor
              : await this.mapsService.estimateRoute(
                  localPrev,
                  item.coordinates,
                  input.transportPreference,
                );

          const legDist = isArrivalDay && sIdx === 0 ? corridor.distanceKm : Math.min(leg.distanceKm, 45);
          const legMin =
            isArrivalDay && sIdx === 0 ? corridor.estimatedDurationMinutes : leg.estimatedDurationMinutes;

          activityHours += item.hours;
          dayTransitKm += legDist;
          totalEstimatedDistanceKm += isArrivalDay && sIdx === 0 ? 0 : legDist;

          dayStops.push({
            id: `day-${currentDay}-stop-${sIdx + 1}-${dest.slug}`,
            orderIndex: sIdx,
            destinationSlug: dest.slug,
            attractionSlug: item.attractionSlug ?? null,
            title: item.title,
            categoryLabel: item.categoryLabel,
            coordinates: item.coordinates,
            estimatedVisitHours: item.hours,
            transitDistanceFromPrevKm: legDist,
            transitMinutesFromPrev: legMin,
            accessibilityNote: item.accessibilityNote ?? null,
            isCustom: false,
          });
          localPrev = item.coordinates;
        }

        let paceWarning: string | null = null;
        if (activityHours > paceCfg.maxHoursPerDay) {
          paceWarning =
            input.locale === 'hi'
              ? `इस दिन की गतिविधियाँ (${activityHours} घंटे) आपकी चुनी हुई गति (${paceCfg.maxHoursPerDay} घंटे) से अधिक हैं।`
              : `Planned sightseeing (${activityHours} hrs) exceeds your ${input.pace} daily comfort threshold (${paceCfg.maxHoursPerDay} hrs).`;
        } else if (isArrivalDay && corridor.estimatedDurationMinutes > 240) {
          paceWarning =
            input.locale === 'hi'
              ? `लंबा पारगमन चरण (~${Math.round(corridor.estimatedDurationMinutes / 60)} घंटे अनुमानित); शाम को विश्राम रखें।`
              : `Long transit corridor (~${Math.round(corridor.estimatedDurationMinutes / 60)} hrs estimated); leave evening flexible for check-in.`;
        }

        days.push({
          dayNumber: currentDay,
          focusDestinationSlug: dest.slug,
          focusDestinationName: dest.name,
          summary: isArrivalDay
            ? input.locale === 'hi'
              ? `${dest.name} आगमन एवं प्रमुख स्थलों का अवलोकन`
              : `Arrival corridor into ${dest.name} and orientation landmarks`
            : input.locale === 'hi'
              ? `${dest.name} संस्कृति, धरोहर एवं स्थानीय अनुभव`
              : `Full exploration day in ${dest.name} — heritage, crafts, and cuisine`,
          totalActivityHours: Number(activityHours.toFixed(1)),
          totalTransitKm: Math.round(dayTransitKm),
          paceWarning,
          stops: dayStops,
        });

        currentDay += 1;
      }

      prevAnchor = dest.coordinates;
    }

    return {
      orderedDestinationSlugs: ordered.map((d) => d.slug),
      orderedDestinations: ordered,
      days,
      totalEstimatedDistanceKm: Math.round(totalEstimatedDistanceKm),
      warnings,
    };
  }

  private allocateDays(ordered: DestinationDetailDto[], totalDays: number): number[] {
    const counts = ordered.map(() => 1);
    let assigned = ordered.length;

    if (totalDays <= ordered.length) {
      return counts.slice(0, Math.max(1, totalDays));
    }

    // Distribute remaining days proportionally up to suggestedDaysMax, then round-robin
    let idx = 0;
    let safety = 0;
    while (assigned < totalDays && safety < 200) {
      safety += 1;
      const dest = ordered[idx % ordered.length]!;
      const maxCap = Math.max(2, dest.suggestedDaysMax);
      if ((counts[idx % ordered.length] ?? 1) < maxCap || safety > ordered.length * 4) {
        counts[idx % ordered.length] = (counts[idx % ordered.length] ?? 1) + 1;
        assigned += 1;
      }
      idx += 1;
    }

    return counts;
  }
}
