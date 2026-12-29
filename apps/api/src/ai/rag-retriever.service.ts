import { Inject, Injectable } from '@nestjs/common';
import type {
  AssistantCitationDto,
  AssistantReferencedDestinationDto,
  BudgetTier,
  Locale,
  TransportPreference,
  TripPlanDto,
} from '@safarnama/shared-types';
import {
  ALL_36_STATES_AND_UTS,
  PILOT_DESTINATIONS,
  type PilotDestinationSeed,
} from '../database/seed-data/reference-data.js';
import { BudgetEstimatorService } from '../trips/budget-estimator.service.js';
import { RoutePlannerService } from '../trips/route-planner.service.js';
import { SafetyGuardService } from './safety-guard.service.js';

export interface RetrievedSnippet {
  sourceId: string;
  destinationSlug: string;
  destinationName: string;
  stateName: string;
  score: number;
  excerpt: string;
}

export interface RetrievalOutput {
  snippets: RetrievedSnippet[];
  citations: AssistantCitationDto[];
  referencedDestinations: AssistantReferencedDestinationDto[];
  matchedDestinations: PilotDestinationSeed[];
  retrievalLatencyMs: number;
  blockedInjectionCount: number;
  asksUnverifiedOperations: boolean;
  asksBookingAction: boolean;
  asksDraftExcludedTopic: boolean;
  asksItinerary: boolean;
  isTooVagueToPlan: boolean;
}

const SLUG_KEYWORDS: Record<string, string[]> = {
  hampi: ['hampi', 'हम्पी', 'vijayanagara', 'विजयनगर', 'karnataka', 'कर्नाटक', 'vittala', 'chariot'],
  jaipur: ['jaipur', 'जयपुर', 'rajasthan', 'राजस्थान', 'amber', 'amer', 'hawa mahal', 'pink city'],
  'alleppey-backwaters': [
    'alleppey',
    'alappuzha',
    'आलेप्पी',
    'backwaters',
    'kerala',
    'केरल',
    'houseboat',
    'kuttanad',
  ],
  varanasi: ['varanasi', 'बनारस', 'वाराणसी', 'kashi', 'काशी', 'ghat', 'ganga', 'sarnath', 'uttar pradesh'],
  'leh-ladakh': ['leh', 'ladakh', 'लेह', 'लद्दाख', 'pangong', 'monastery', 'himalaya', 'khardung', 'altitude'],
  'cherrapunji-sohra': [
    'sohra',
    'cherrapunji',
    'चेरापूंजी',
    'सोहरा',
    'meghalaya',
    'मेघालय',
    'living root',
    'northeast',
    'monsoon',
  ],
  konark: ['konark', 'कोणार्क', 'odisha', 'ओडिशा', 'sun temple', 'सूर्य मंदिर', 'puri', 'kalinga'],
};

const SOURCE_BY_SLUG: Record<
  string,
  { title: string; publisher: string; reliabilityTier: string; url: string }
> = {
  hampi: {
    title: 'Group of Monuments at Hampi — UNESCO World Heritage & ASI Dossier',
    publisher: 'Archaeological Survey of India / UNESCO',
    reliabilityTier: 'official',
    url: 'https://whc.unesco.org/en/list/241',
  },
  jaipur: {
    title: 'Jaipur City & Hill Forts of Rajasthan — Rajasthan Tourism & UNESCO',
    publisher: 'Department of Tourism, Rajasthan / UNESCO',
    reliabilityTier: 'official',
    url: 'https://whc.unesco.org/en/list/1605',
  },
  'alleppey-backwaters': {
    title: 'Alappuzha Backwaters & Kuttanad Heritage',
    publisher: 'Kerala Tourism Department',
    reliabilityTier: 'official',
    url: 'https://www.keralatourism.org/',
  },
  varanasi: {
    title: 'Varanasi Ghats, Kashi Heritage & Sarnath Buddhist Archaeological Complex',
    publisher: 'Uttar Pradesh Tourism / ASI Sarnath Circle',
    reliabilityTier: 'official',
    url: 'https://whc.unesco.org/en/statesparties/in',
  },
  'leh-ladakh': {
    title: 'Ladakh Travel, Inner Line Permits & High-Altitude Health Advisory',
    publisher: 'UT Ladakh Administration',
    reliabilityTier: 'official',
    url: 'https://ladakh.nic.in/',
  },
  'cherrapunji-sohra': {
    title: 'Sohra (Cherrapunji) Living Root Bridges & Mawlynnong Community Ecology',
    publisher: 'Meghalaya Tourism Department',
    reliabilityTier: 'official',
    url: 'https://www.meghalayatourism.in/',
  },
  konark: {
    title: 'Sun Temple, Konârak — Kalinga Monument Dossier',
    publisher: 'Archaeological Survey of India / UNESCO',
    reliabilityTier: 'official',
    url: 'https://whc.unesco.org/en/list/246',
  },
};

const ORIGIN_HUBS: Array<{
  keywords: string[];
  label: string;
  coordinates: { lat: number; lng: number };
}> = [
  { keywords: ['bengaluru', 'bangalore', 'बेंगलुरु'], label: 'Bengaluru', coordinates: { lat: 12.9716, lng: 77.5946 } },
  { keywords: ['mumbai', 'bombay', 'मुंबई'], label: 'Mumbai', coordinates: { lat: 19.076, lng: 72.8777 } },
  { keywords: ['kolkata', 'कलकत्ता', 'कोलकाता'], label: 'Kolkata', coordinates: { lat: 22.5726, lng: 88.3639 } },
  { keywords: ['chennai', 'चेन्नई'], label: 'Chennai', coordinates: { lat: 13.0827, lng: 80.2707 } },
  { keywords: ['guwahati', 'गुवाहाटी'], label: 'Guwahati', coordinates: { lat: 26.1445, lng: 91.7362 } },
  { keywords: ['delhi', 'new delhi', 'दिल्ली'], label: 'New Delhi', coordinates: { lat: 28.6139, lng: 77.209 } },
];

@Injectable()
export class RagRetrieverService {
  constructor(
    @Inject(SafetyGuardService)
    private readonly safetyGuard: SafetyGuardService,
    @Inject(RoutePlannerService)
    private readonly routePlanner: RoutePlannerService,
    @Inject(BudgetEstimatorService)
    private readonly budgetEstimator: BudgetEstimatorService,
  ) {}

  retrieve(query: string, locale: Locale, limit = 6): RetrievalOutput {
    const startMs = performance.now();
    const lower = query.toLowerCase();
    const tokens = Array.from(
      new Set(
        lower
          .split(/[\s,.;:!?/()\-।]+/)
          .map((t) => t.trim())
          .filter((t) => t.length >= 2),
      ),
    );

    const publishedDestinations = PILOT_DESTINATIONS.filter((d) => d.cmsStatus === 'published');
    const draftDestinations = PILOT_DESTINATIONS.filter((d) => d.cmsStatus !== 'published');

    const asksDraftExcludedTopic = draftDestinations.some(
      (d) =>
        lower.includes(d.slug.toLowerCase()) ||
        lower.includes((d.en.name.toLowerCase().split(' ')[0] ?? '').trim()) ||
        lower.includes('kaziranga') ||
        lower.includes('काजीरंगा'),
    );

    const asksUnverifiedOperations =
      /\b(exact\s+ticket|entry\s+fee|ticket\s+price|opening\s+hour|closing\s+time|train\s+schedule|flight\s+timing|today\s+weather|tomorrow\s+open|कितने\s+रुपये\s+टिकट|खुलने\s+का\s+समय)\b/i.test(
        query,
      );

    const asksBookingAction =
      /\b(book\s+(?:a|my|the)?\s*(?:hotel|flight|ticket|train|cab|tour)|reserve\s+room|pay\s+now|checkout|बुकिंग\s+कर|टिकट\s+बुक)\b/i.test(
        query,
      );

    const asksItinerary =
      /\b(itinerary|plan\s+a?\s*trip|days?\s+trip|route|circuit|schedule|modify\s+itinerary|add\s+day|यात्रा\s+योजना|दिन\s+का\s+टूर|कार्यक्रम)\b/i.test(
        query,
      );

    const scored: Array<{ dest: PilotDestinationSeed; score: number }> = [];

    for (const dest of publishedDestinations) {
      let score = 0;
      const state = ALL_36_STATES_AND_UTS.find((s) => s.code === dest.stateCode);
      const explicitKeys = SLUG_KEYWORDS[dest.slug] ?? [];

      for (const kw of explicitKeys) {
        if (lower.includes(kw)) score += 12;
      }

      const corpus = [
        dest.en.name,
        dest.hi.name,
        dest.en.tagline,
        dest.hi.tagline,
        dest.en.overview,
        dest.hi.overview,
        dest.en.historySummary,
        dest.bestSeasonLabelEn,
        dest.bestSeasonLabelHi,
        dest.primaryCategorySlug,
        ...dest.categorySlugs,
        state?.nameEn ?? '',
        state?.nameHi ?? '',
        state?.region ?? '',
        ...dest.attractions.map((a) => `${a.enName} ${a.hiName} ${a.enSummary}`),
        ...dest.cuisines.map((c) => `${c.enDishName} ${c.hiDishName} ${c.enDescription}`),
        ...dest.festivals.map((f) => `${f.enName} ${f.hiName}`),
      ]
        .join(' ')
        .toLowerCase();

      for (const tok of tokens) {
        if (corpus.includes(tok)) {
          score += 2.5;
        }
      }

      if (dest.isHiddenGem && /\b(hidden\s+gem|offbeat|quiet|अनछुए|कम\s+भीड़)\b/i.test(query)) {
        score += 6;
      }

      if (score > 0) {
        scored.push({ dest, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);

    const matchedDestinations = scored.slice(0, Math.min(limit, 5)).map((item) => item.dest);

    let blockedInjectionCount = 0;
    const snippets: RetrievedSnippet[] = [];
    const citations: AssistantCitationDto[] = [];
    const referencedDestinations: AssistantReferencedDestinationDto[] = [];

    for (const item of scored.slice(0, limit)) {
      const { dest, score } = item;
      const state = ALL_36_STATES_AND_UTS.find((s) => s.code === dest.stateCode);
      const isHi = locale === 'hi';
      const destName = isHi ? dest.hi.name : dest.en.name;
      const stateName = state ? (isHi ? state.nameHi : state.nameEn) : dest.stateCode;

      const rawExcerpt = [
        `${destName} (${stateName}, ${dest.suggestedDaysMin}-${dest.suggestedDaysMax} days, region: ${state?.region ?? ''}, elevation: ${dest.elevationMeters ?? 'unspecified'}m, best window: ${isHi ? dest.bestSeasonLabelHi : dest.bestSeasonLabelEn}).`,
        isHi ? dest.hi.overview : dest.en.overview,
        isHi ? dest.hi.historySummary : dest.en.historySummary,
        `Key attractions: ${dest.attractions.map((a) => (isHi ? a.hiName : a.enName)).join(', ')}.`,
        `Cuisine highlights: ${dest.cuisines.map((c) => (isHi ? c.hiDishName : c.enDishName)).join(', ')}.`,
        `Access: Rail (${dest.nearestRailwayStation}), Air (${dest.nearestAirport}).`,
        `Daily INR Planning Benchmarks: Budget ₹${dest.dailyBudgetBenchmarksInr.budget}, Midrange ₹${dest.dailyBudgetBenchmarksInr.midrange}, Comfort ₹${dest.dailyBudgetBenchmarksInr.comfort}.`,
        `Verified Caveat: Entry fees and official hours are NOT stored here (entryFeeVerified=false); verify on ASI/State portal.`,
      ]
        .filter(Boolean)
        .join(' ');

      const sanitized = this.safetyGuard.sanitizeRetrievedText(rawExcerpt);
      if (sanitized.blockedInjection) {
        blockedInjectionCount += 1;
      }

      const src = SOURCE_BY_SLUG[dest.slug] ?? {
        title: `${dest.en.name} Official Editorial Dossier`,
        publisher: 'State Tourism Department & ASI',
        reliabilityTier: 'official',
        url: 'https://whc.unesco.org/en/statesparties/in',
      };
      const sourceId = `${dest.slug}::official-source`;

      snippets.push({
        sourceId,
        destinationSlug: dest.slug,
        destinationName: destName,
        stateName,
        score: Number(score.toFixed(1)),
        excerpt: sanitized.cleaned,
      });

      referencedDestinations.push({
        slug: dest.slug,
        name: destName,
        stateName,
        primaryCategorySlug: dest.primaryCategorySlug,
      });

      citations.push({
        sourceId,
        title: src.title,
        publisher: src.publisher,
        destinationSlug: dest.slug,
        destinationName: destName,
        reliabilityTier: src.reliabilityTier,
        url: src.url,
      });
    }

    const isTooVagueToPlan =
      asksItinerary && matchedDestinations.length === 0 && !asksDraftExcludedTopic;

    const retrievalLatencyMs = Math.max(1, Math.round(performance.now() - startMs));

    return {
      snippets,
      citations,
      referencedDestinations,
      matchedDestinations,
      retrievalLatencyMs,
      blockedInjectionCount,
      asksUnverifiedOperations,
      asksBookingAction,
      asksDraftExcludedTopic,
      asksItinerary,
      isTooVagueToPlan,
    };
  }

  async buildValidatedItineraryIfApplicable(params: {
    query: string;
    locale: Locale;
    retrieval: RetrievalOutput;
    preferredOriginLabel?: string;
    preferredBudgetTier?: BudgetTier;
    preferredDays?: number;
  }): Promise<TripPlanDto | null> {
    if (!params.retrieval.asksItinerary || params.retrieval.matchedDestinations.length === 0) {
      return null;
    }

    const dayMatch = params.query.match(/\b([1-9]|1[0-9]|2[01])\s*(?:day|days|दिन)\b/i);
    const totalDays = params.preferredDays ?? (dayMatch ? Number(dayMatch[1]) : 4);

    let budgetTier: BudgetTier = params.preferredBudgetTier ?? 'midrange';
    if (/\b(budget|cheap|backpack|किफायती|सस्ता)\b/i.test(params.query)) {
      budgetTier = 'budget';
    } else if (/\b(comfort|luxury|premium|आरामदायक|लग्जरी)\b/i.test(params.query)) {
      budgetTier = 'comfort';
    }

    let transportPreference: TransportPreference = 'rail_road';
    if (/\b(flight|fly|air|विमान|उड़ान)\b/i.test(params.query)) {
      transportPreference = 'flight_assisted';
    } else if (/\b(drive|car|road\s*trip|कार|सड़क)\b/i.test(params.query)) {
      transportPreference = 'road_self';
    }

    const lowerQuery = params.query.toLowerCase();
    const matchedHub =
      ORIGIN_HUBS.find((h) => h.keywords.some((kw) => lowerQuery.includes(kw))) ??
      ORIGIN_HUBS.find((h) => h.label === params.preferredOriginLabel) ??
      ORIGIN_HUBS[5]!;

    const selectedSlugs = params.retrieval.matchedDestinations.slice(0, 3).map((d) => d.slug);
    const plan = await this.routePlanner.planItinerary({
      title:
        params.locale === 'hi'
          ? `सफ़रनामा ${totalDays}-दिवसीय भारत यात्रा प्रस्ताव`
          : `Safarnama ${totalDays}-Day Grounded Proposal`,
      locale: params.locale,
      originLabel: matchedHub.label,
      originCoordinates: matchedHub.coordinates,
      destinationSlugs: selectedSlugs,
      totalDays,
      travellersCount: 2,
      pace: 'balanced',
      transportPreference,
      accessibilityRequired: false,
      familyFriendly: false,
      interests: ['heritage', 'culture'],
    });

    const benchmarks = plan.orderedDestinations.map(
      (d) => d.dailyBudgetBenchmarksInr?.midrange ?? 4500,
    );

    const budget = this.budgetEstimator.estimateBudget({
      locale: params.locale,
      tier: budgetTier,
      travellersCount: 2,
      totalDays: plan.days.length,
      totalDistanceKm: plan.totalEstimatedDistanceKm,
      transportPreference,
      destinationDailyBenchmarksInr: benchmarks,
    });

    return {
      title:
        params.locale === 'hi'
          ? `सफ़रनामा ${totalDays}-दिवसीय भारत यात्रा प्रस्ताव`
          : `Safarnama ${totalDays}-Day Grounded Proposal`,
      locale: params.locale,
      originLabel: matchedHub.label,
      originCoordinates: matchedHub.coordinates,
      totalDays: plan.days.length,
      travellersCount: 2,
      pace: 'balanced',
      budgetTier,
      transportPreference,
      accessibilityRequired: false,
      familyFriendly: false,
      interests: ['heritage', 'culture'],
      orderedDestinationSlugs: plan.orderedDestinationSlugs,
      totalEstimatedDistanceKm: plan.totalEstimatedDistanceKm,
      warnings: plan.warnings,
      days: plan.days,
      budget,
      updatedAt: new Date().toISOString(),
    };
  }
}
