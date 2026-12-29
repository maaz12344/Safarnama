import { Injectable } from '@nestjs/common';
import type {
  BudgetTier,
  Locale,
  TransportPreference,
  TripBudgetBreakdownDto,
  TripBudgetCategoryDto,
} from '@safarnama/shared-types';

export interface BudgetEstimationInput {
  locale: Locale;
  tier: BudgetTier;
  travellersCount: number;
  totalDays: number;
  totalDistanceKm: number;
  transportPreference: TransportPreference;
  destinationDailyBenchmarksInr?: number[];
}

const DAILY_STAY_PER_ROOM_INR: Record<BudgetTier, number> = {
  budget: 1800,
  midrange: 4600,
  comfort: 10500,
};

const DAILY_FOOD_PER_PERSON_INR: Record<BudgetTier, number> = {
  budget: 650,
  midrange: 1400,
  comfort: 2800,
};

const DAILY_LOCAL_ACTIVITIES_PER_PERSON_INR: Record<BudgetTier, number> = {
  budget: 350,
  midrange: 850,
  comfort: 1900,
};

const TRANSPORT_PER_KM_PER_PERSON_INR: Record<TransportPreference, number> = {
  rail_road: 2.6,
  road_self: 4.4,
  flight_assisted: 6.8,
};

@Injectable()
export class BudgetEstimatorService {
  estimateBudget(input: BudgetEstimationInput): TripBudgetBreakdownDto {
    const days = Math.max(1, input.totalDays);
    const nights = Math.max(1, days - 1);
    const travellers = Math.max(1, input.travellersCount);
    const rooms = Math.max(1, Math.ceil(travellers / 2));

    // Blend regional benchmark adjustment if destination daily benchmarks were supplied
    const avgRegionalMid =
      input.destinationDailyBenchmarksInr && input.destinationDailyBenchmarksInr.length > 0
        ? input.destinationDailyBenchmarksInr.reduce((acc, v) => acc + v, 0) /
          input.destinationDailyBenchmarksInr.length
        : 4500;
    const regionMultiplier = Math.max(0.85, Math.min(1.25, avgRegionalMid / 4500));

    const accommodation = Math.round(
      DAILY_STAY_PER_ROOM_INR[input.tier] * regionMultiplier * rooms * nights,
    );

    const corridorRate = TRANSPORT_PER_KM_PER_PERSON_INR[input.transportPreference];
    const intercityShare = Math.round(input.totalDistanceKm * corridorRate * travellers);
    const localDailyTransit =
      (input.tier === 'budget' ? 450 : input.tier === 'midrange' ? 1100 : 2200) * days * rooms;
    const transport = intercityShare + localDailyTransit;

    const food = Math.round(
      DAILY_FOOD_PER_PERSON_INR[input.tier] * regionMultiplier * travellers * days,
    );

    const activities = Math.round(
      DAILY_LOCAL_ACTIVITIES_PER_PERSON_INR[input.tier] * travellers * days,
    );

    const subtotal = accommodation + transport + food + activities;
    const contingency = Math.round(subtotal * 0.1);
    const totalEstimatedInr = subtotal + contingency;
    const perPersonPerDayInr = Math.round(totalEstimatedInr / (travellers * days));

    const items: TripBudgetCategoryDto[] = [
      {
        category: 'accommodation',
        labelEn: 'Accommodation (Indicative)',
        labelHi: 'आवास (अनुमानित)',
        amountInr: accommodation,
        assumption: `${nights} night(s) × ${rooms} double-occupancy room(s) at ${input.tier} India regional benchmark.`,
      },
      {
        category: 'transport',
        labelEn: 'Inter-city & Local Transport',
        labelHi: 'अंतर-नगरीय एवं स्थानीय परिवहन',
        amountInr: transport,
        assumption: `~${input.totalDistanceKm} km (${input.transportPreference.replace('_', ' ')}) + local auto/cab city allowance.`,
      },
      {
        category: 'food',
        labelEn: 'Meals & Local Refreshments',
        labelHi: 'भोजन एवं स्थानीय जलपान',
        amountInr: food,
        assumption: `${travellers} traveller(s) × ${days} day(s) regional dining estimate.`,
      },
      {
        category: 'activities',
        labelEn: 'Guides, Crafts & Entry Allowance',
        labelHi: 'गाइड, शिल्प एवं प्रवेश भत्ता',
        amountInr: activities,
        assumption:
          'Indicative cultural allowance only. Monument & sanctuary fees are not pre-booked; confirm official ASI/state rates.',
      },
      {
        category: 'contingency',
        labelEn: 'Weather & Buffer Reserve (10%)',
        labelHi: 'मौसम एवं आकस्मिक आरक्षित (10%)',
        amountInr: contingency,
        assumption: '10% planning buffer for seasonal tariff shifts and route detours.',
      },
    ];

    return {
      currency: 'INR',
      tier: input.tier,
      travellersCount: travellers,
      totalDays: days,
      totalEstimatedInr,
      perPersonPerDayInr,
      disclaimer:
        input.locale === 'hi'
          ? 'यह केवल यात्रा नियोजन हेतु सांकेतिक INR बजट अनुमान है। सफ़रनामा कोई टिकट, होटल या सफ़ारी बुकिंग नहीं करता।'
          : 'Indicative INR planning estimate only; actual prices vary seasonally. Safarnama does not process bookings, reservations, or payments.',
      assumptionsUpdatedAt: '2026-01-15',
      items,
    };
  }
}
