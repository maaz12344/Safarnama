import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createNestApp } from '../app.factory.js';
import { RoutePlannerService } from './route-planner.service.js';

describe('RoutePlannerService (Phase 5 geographic sequencing & pacing)', () => {
  let app: NestFastifyApplication;
  let routePlanner: RoutePlannerService;

  beforeAll(async () => {
    app = await createNestApp();
    await app.init();
    routePlanner = app.get(RoutePlannerService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('orders multi-region destinations starting nearest the chosen origin hub', async () => {
    // From New Delhi, Jaipur (~280 km) must come before Varanasi (~780 km) and Alleppey (>2000 km)
    const plan = await routePlanner.planItinerary({
      title: 'North to South Test Arc',
      locale: 'en',
      originLabel: 'New Delhi',
      originCoordinates: { lat: 28.6139, lng: 77.209 },
      destinationSlugs: ['alleppey-backwaters', 'varanasi', 'jaipur'],
      totalDays: 6,
      travellersCount: 2,
      pace: 'balanced',
      transportPreference: 'flight_assisted',
      accessibilityRequired: false,
      familyFriendly: false,
      interests: ['heritage'],
    });

    expect(plan.orderedDestinationSlugs[0]).toBe('jaipur');
    expect(plan.orderedDestinationSlugs[1]).toBe('varanasi');
    expect(plan.orderedDestinationSlugs[2]).toBe('alleppey-backwaters');
    expect(plan.days.length).toBe(6);
    expect(plan.totalEstimatedDistanceKm).toBeGreaterThan(2000);
  });

  it('emits Ladakh altitude acclimatization warning and tight-schedule warning when applicable', async () => {
    const plan = await routePlanner.planItinerary({
      title: 'Tight Ladakh + Jaipur',
      locale: 'en',
      originLabel: 'New Delhi',
      originCoordinates: { lat: 28.6139, lng: 77.209 },
      destinationSlugs: ['leh-ladakh', 'jaipur'],
      totalDays: 1,
      travellersCount: 2,
      pace: 'active',
      transportPreference: 'road_self',
      accessibilityRequired: false,
      familyFriendly: true,
      interests: ['mountain'],
    });

    expect(plan.warnings.some((w) => w.includes('3,524 m'))).toBe(true);
    expect(plan.warnings.some((w) => w.toLowerCase().includes('tight'))).toBe(true);
  });
});
