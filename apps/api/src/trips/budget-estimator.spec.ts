import { describe, expect, it } from 'vitest';
import { BudgetEstimatorService } from './budget-estimator.service.js';

describe('BudgetEstimatorService (Phase 5 INR indicative breakdown)', () => {
  const estimator = new BudgetEstimatorService();

  it('computes itemized INR categories whose sum matches totalEstimatedInr', () => {
    const breakdown = estimator.estimateBudget({
      locale: 'en',
      tier: 'midrange',
      travellersCount: 3,
      totalDays: 5,
      totalDistanceKm: 640,
      transportPreference: 'rail_road',
      destinationDailyBenchmarksInr: [4200, 4800],
    });

    expect(breakdown.currency).toBe('INR');
    expect(breakdown.items).toHaveLength(5);

    const sum = breakdown.items.reduce((acc, item) => acc + item.amountInr, 0);
    expect(sum).toBe(breakdown.totalEstimatedInr);
    expect(breakdown.perPersonPerDayInr).toBeGreaterThan(0);
    expect(breakdown.disclaimer.toLowerCase()).toContain('does not process bookings');
  });

  it('scales room costs by double-occupancy and transport costs by corridor preference', () => {
    const soloRail = estimator.estimateBudget({
      locale: 'en',
      tier: 'budget',
      travellersCount: 1,
      totalDays: 4,
      totalDistanceKm: 500,
      transportPreference: 'rail_road',
    });

    const groupFlight = estimator.estimateBudget({
      locale: 'en',
      tier: 'comfort',
      travellersCount: 4,
      totalDays: 4,
      totalDistanceKm: 500,
      transportPreference: 'flight_assisted',
    });

    expect(groupFlight.totalEstimatedInr).toBeGreaterThan(soloRail.totalEstimatedInr * 4);
  });

  it('provides Hindi disclaimer when locale is hi', () => {
    const hiBudget = estimator.estimateBudget({
      locale: 'hi',
      tier: 'midrange',
      travellersCount: 2,
      totalDays: 3,
      totalDistanceKm: 300,
      transportPreference: 'rail_road',
    });

    expect(hiBudget.disclaimer).toContain('INR');
    expect(hiBudget.disclaimer).toContain('बुकिंग नहीं करता');
  });
});
