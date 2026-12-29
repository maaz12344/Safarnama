'use client';

import {
  formatInr,
  type BudgetTier,
  type DestinationSummaryDto,
  type GeoPoint,
  type Locale,
  type MapClientConfigDto,
  type TransportPreference,
  type TravelPace,
  type TripPlanDto,
} from '@safarnama/shared-types';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Plus,
  RotateCcw,
  Route,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SafarnamaMapCanvas, type RouteStopPin } from '@/components/map/SafarnamaMapCanvas';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/StateFeedback';
import { createBrowserApiClient } from '@/lib/api';
import { WEB_COPY } from '@/lib/i18n';

interface TripPlannerWorkspaceProps {
  locale: Locale;
  mapConfig: MapClientConfigDto;
  destinations: DestinationSummaryDto[];
  initialSharedTrip?: TripPlanDto | null;
  initialPreset?: string;
  initialDestSlug?: string;
}

const ORIGIN_HUBS: Array<{ labelEn: string; labelHi: string; coordinates: GeoPoint }> = [
  { labelEn: 'New Delhi', labelHi: 'नई दिल्ली', coordinates: { lat: 28.6139, lng: 77.209 } },
  { labelEn: 'Bengaluru', labelHi: 'बेंगलुरु', coordinates: { lat: 12.9716, lng: 77.5946 } },
  { labelEn: 'Mumbai', labelHi: 'मुंबई', coordinates: { lat: 19.076, lng: 72.8777 } },
  { labelEn: 'Kolkata', labelHi: 'कोलकाता', coordinates: { lat: 22.5726, lng: 88.3639 } },
  { labelEn: 'Chennai', labelHi: 'चेन्नई', coordinates: { lat: 13.0827, lng: 80.2707 } },
  { labelEn: 'Hyderabad', labelHi: 'हैदराबाद', coordinates: { lat: 17.385, lng: 78.4867 } },
];

interface PresetConfig {
  id: string;
  labelEn: string;
  labelHi: string;
  originLabelEn: string;
  destinationSlugs: string[];
  totalDays: number;
  pace: TravelPace;
  transportPreference: TransportPreference;
}

const PRESETS: readonly PresetConfig[] = [
  {
    id: 'royal-ganga',
    labelEn: 'Royal Rajasthan & Ganga (5d)',
    labelHi: 'राजस्थान एवं गंगा (5 दिन)',
    originLabelEn: 'New Delhi',
    destinationSlugs: ['jaipur', 'varanasi'],
    totalDays: 5,
    pace: 'balanced',
    transportPreference: 'rail_road',
  },
  {
    id: 'deccan-backwaters',
    labelEn: 'Deccan & Backwaters (6d)',
    labelHi: 'दक्कन एवं बैकवाटर्स (6 दिन)',
    originLabelEn: 'Bengaluru',
    destinationSlugs: ['hampi', 'alleppey-backwaters'],
    totalDays: 6,
    pace: 'relaxed',
    transportPreference: 'rail_road',
  },
  {
    id: 'eastern-gems',
    labelEn: 'Kalinga & Khasi Bridges (5d)',
    labelHi: 'कोणार्क एवं सोहरा (5 दिन)',
    originLabelEn: 'Kolkata',
    destinationSlugs: ['konark', 'cherrapunji-sohra'],
    totalDays: 5,
    pace: 'balanced',
    transportPreference: 'flight_assisted',
  },
];

const DRAFT_STORAGE_KEY = 'safarnama:trip-draft:v1';
const OWNER_TOKENS_STORAGE_KEY = 'safarnama:trip-owners:v1';

export function TripPlannerWorkspace({
  locale,
  mapConfig,
  destinations,
  initialSharedTrip = null,
  initialPreset = '',
  initialDestSlug = '',
}: TripPlannerWorkspaceProps) {
  const copy = WEB_COPY[locale].plannerPage;
  const feedback = WEB_COPY[locale].states;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const defaultPreset = PRESETS.find((p) => p.id === initialPreset);

  const [title, setTitle] = useState(
    initialSharedTrip?.title ||
      (locale === 'hi' ? 'मेरी भारत यात्रा योजना' : 'My India Discovery Journey'),
  );
  const [originLabel, setOriginLabel] = useState(
    initialSharedTrip?.originLabel || defaultPreset?.originLabelEn || 'New Delhi',
  );
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => {
    if (initialSharedTrip) return initialSharedTrip.orderedDestinationSlugs;
    if (defaultPreset) return defaultPreset.destinationSlugs;
    if (initialDestSlug && destinations.some((d) => d.slug === initialDestSlug)) {
      return [initialDestSlug];
    }
    return ['jaipur', 'varanasi'].filter((s) => destinations.some((d) => d.slug === s));
  });
  const [totalDays, setTotalDays] = useState(
    initialSharedTrip?.totalDays ?? defaultPreset?.totalDays ?? 5,
  );
  const [travellersCount, setTravellersCount] = useState(
    initialSharedTrip?.travellersCount ?? 2,
  );
  const [pace, setPace] = useState<TravelPace>(
    initialSharedTrip?.pace ?? defaultPreset?.pace ?? 'balanced',
  );
  const [budgetTier, setBudgetTier] = useState<BudgetTier>(
    initialSharedTrip?.budgetTier ?? 'midrange',
  );
  const [transportPreference, setTransportPreference] = useState<TransportPreference>(
    initialSharedTrip?.transportPreference ?? defaultPreset?.transportPreference ?? 'rail_road',
  );
  const [accessibilityRequired, setAccessibilityRequired] = useState(
    initialSharedTrip?.accessibilityRequired ?? false,
  );
  const [familyFriendly, setFamilyFriendly] = useState(
    initialSharedTrip?.familyFriendly ?? false,
  );

  const [plan, setPlan] = useState<TripPlanDto | null>(initialSharedTrip);
  const [isReadOnlyShare, setIsReadOnlyShare] = useState(Boolean(initialSharedTrip));
  const [customStopTitles, setCustomStopTitles] = useState<Record<number, string>>({});
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [shareUrlCopied, setShareUrlCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const originHub =
    ORIGIN_HUBS.find((h) => h.labelEn === originLabel) ?? ORIGIN_HUBS[0]!;

  // Hydrate browser-local draft or auto-generate first plan on mount
  useEffect(() => {
    if (initialSharedTrip) {
      return;
    }

    if (!initialPreset && !initialDestSlug && typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as TripPlanDto;
          if (parsed && Array.isArray(parsed.days) && parsed.days.length > 0) {
            setPlan(parsed);
            setTitle(parsed.title);
            setOriginLabel(parsed.originLabel);
            setSelectedSlugs(parsed.orderedDestinationSlugs);
            setTotalDays(parsed.totalDays);
            setTravellersCount(parsed.travellersCount);
            setPace(parsed.pace);
            setBudgetTier(parsed.budgetTier);
            setTransportPreference(parsed.transportPreference);
            setAccessibilityRequired(parsed.accessibilityRequired);
            setFamilyFriendly(parsed.familyFriendly);
            return;
          }
        }
      } catch {
        // Ignore corrupt local draft
      }
    }

    void handleGeneratePreview();
  }, []);

  // Persist anonymous browser-local draft whenever editable plan updates
  useEffect(() => {
    if (!plan || isReadOnlyShare || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(plan));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [plan, isReadOnlyShare]);

  async function handleGeneratePreview(override?: Partial<PresetConfig>) {
    const slugs = override?.destinationSlugs ?? selectedSlugs;
    if (slugs.length === 0) {
      setErrorMsg(
        locale === 'hi'
          ? 'कम से कम एक गंतव्य चुनें।'
          : 'Please select at least one published destination.',
      );
      return;
    }

    const nextOriginLabel = override?.originLabelEn ?? originLabel;
    const hub = ORIGIN_HUBS.find((h) => h.labelEn === nextOriginLabel) ?? ORIGIN_HUBS[0]!;
    const nextDays = override?.totalDays ?? totalDays;
    const nextPace = override?.pace ?? pace;
    const nextTransport = override?.transportPreference ?? transportPreference;

    setGenerating(true);
    setErrorMsg(null);
    setStatusNotice(null);
    setIsReadOnlyShare(false);

    try {
      const api = createBrowserApiClient();
      const res = await api.generateTripPreview({
        title,
        locale,
        originLabel: hub.labelEn,
        originCoordinates: hub.coordinates,
        destinationSlugs: slugs,
        totalDays: nextDays,
        travellersCount,
        pace: nextPace,
        budgetTier,
        transportPreference: nextTransport,
        accessibilityRequired,
        familyFriendly,
        interests: [],
      });
      if (res.success) {
        setPlan(res.data);
      } else {
        setErrorMsg(res.error.message);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : feedback.errorTitle);
    } finally {
      setGenerating(false);
    }
  }

  function toggleSlug(slug: string) {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  function applyPreset(preset: PresetConfig) {
    setOriginLabel(preset.originLabelEn);
    setSelectedSlugs(preset.destinationSlugs);
    setTotalDays(preset.totalDays);
    setPace(preset.pace);
    setTransportPreference(preset.transportPreference);
    setTitle(locale === 'hi' ? preset.labelHi : preset.labelEn);
    void handleGeneratePreview(preset);
  }

  function moveStop(dayIndex: number, stopIndex: number, delta: -1 | 1) {
    if (!plan || isReadOnlyShare) return;
    const nextDays = plan.days.map((d, idx) => {
      if (idx !== dayIndex) return d;
      const target = stopIndex + delta;
      if (target < 0 || target >= d.stops.length) return d;
      const reordered = [...d.stops];
      const [moved] = reordered.splice(stopIndex, 1);
      if (moved) {
        reordered.splice(target, 0, moved);
      }
      return {
        ...d,
        stops: reordered.map((s, orderIdx) => ({ ...s, orderIndex: orderIdx })),
      };
    });
    setPlan({ ...plan, days: nextDays, updatedAt: new Date().toISOString() });
  }

  function removeStop(dayIndex: number, stopIndex: number) {
    if (!plan || isReadOnlyShare) return;
    const nextDays = plan.days.map((d, idx) => {
      if (idx !== dayIndex) return d;
      const nextStops = d.stops
        .filter((_, sIdx) => sIdx !== stopIndex)
        .map((s, orderIdx) => ({ ...s, orderIndex: orderIdx }));
      const totalActivityHours = Number(
        nextStops.reduce((sum, s) => sum + s.estimatedVisitHours, 0).toFixed(1),
      );
      return {
        ...d,
        stops: nextStops,
        totalActivityHours,
      };
    });
    setPlan({ ...plan, days: nextDays, updatedAt: new Date().toISOString() });
  }

  function addCustomStop(dayIndex: number) {
    if (!plan || isReadOnlyShare) return;
    const rawTitle = (customStopTitles[dayIndex] ?? '').trim();
    if (!rawTitle) return;

    const targetDay = plan.days[dayIndex];
    if (!targetDay) return;
    const dest = destinations.find((d) => d.slug === targetDay.focusDestinationSlug);
    const coords = dest?.coordinates ?? plan.originCoordinates;

    const nextStop = {
      id: `custom-${dayIndex + 1}-${Date.now()}`,
      orderIndex: targetDay.stops.length,
      destinationSlug: targetDay.focusDestinationSlug,
      attractionSlug: null,
      title: rawTitle,
      categoryLabel: locale === 'hi' ? 'कस्टम पड़ाव' : 'custom stop',
      coordinates: coords,
      estimatedVisitHours: 2,
      transitDistanceFromPrevKm: 5,
      transitMinutesFromPrev: 20,
      accessibilityNote: null,
      isCustom: true,
    };

    const nextDays = plan.days.map((d, idx) => {
      if (idx !== dayIndex) return d;
      const nextStops = [...d.stops, nextStop];
      const totalActivityHours = Number(
        nextStops.reduce((sum, s) => sum + s.estimatedVisitHours, 0).toFixed(1),
      );
      return { ...d, stops: nextStops, totalActivityHours };
    });

    setPlan({ ...plan, days: nextDays, updatedAt: new Date().toISOString() });
    setCustomStopTitles((prev) => ({ ...prev, [dayIndex]: '' }));
  }

  async function handleSaveAndShare() {
    if (!plan) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusNotice(null);

    try {
      const api = createBrowserApiClient();
      const payload = {
        title: plan.title,
        locale: plan.locale,
        originLabel: plan.originLabel,
        originCoordinates: plan.originCoordinates,
        totalDays: plan.totalDays,
        travellersCount: plan.travellersCount,
        pace: plan.pace,
        budgetTier: plan.budgetTier,
        transportPreference: plan.transportPreference,
        accessibilityRequired: plan.accessibilityRequired,
        familyFriendly: plan.familyFriendly,
        interests: plan.interests,
        orderedDestinationSlugs: plan.orderedDestinationSlugs,
        days: plan.days,
      };

      let shareSlug = plan.shareSlug;
      if (plan.id && typeof window !== 'undefined') {
        const ownersRaw = window.localStorage.getItem(OWNER_TOKENS_STORAGE_KEY);
        const owners = ownersRaw ? (JSON.parse(ownersRaw) as Record<string, string>) : {};
        const token = owners[plan.id];
        if (token) {
          const updated = await api.updateTrip(plan.id, token, payload);
          if (updated.success) {
            setPlan(updated.data);
            shareSlug = updated.data.shareSlug;
          }
        }
      }

      if (!shareSlug || !plan.id) {
        const created = await api.createTrip(payload);
        if (created.success) {
          setPlan(created.data.trip);
          shareSlug = created.data.shareSlug;
          if (typeof window !== 'undefined') {
            const ownersRaw = window.localStorage.getItem(OWNER_TOKENS_STORAGE_KEY);
            const owners = ownersRaw ? (JSON.parse(ownersRaw) as Record<string, string>) : {};
            owners[created.data.id] = created.data.ownerToken;
            window.localStorage.setItem(OWNER_TOKENS_STORAGE_KEY, JSON.stringify(owners));
          }
        }
      }

      if (shareSlug && typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('share', shareSlug);
        url.searchParams.delete('preset');
        url.searchParams.delete('dest');
        window.history.replaceState({}, '', url.toString());
        await navigator.clipboard?.writeText(url.toString()).catch(() => undefined);
        setShareUrlCopied(true);
        setStatusNotice(
          locale === 'hi'
            ? `साझा लिंक तैयार और कॉपी किया गया: ?share=${shareSlug}`
            : `Itinerary saved and shareable link copied (?share=${shareSlug}).`,
        );
        setTimeout(() => setShareUrlCopied(false), 3000);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : feedback.errorTitle);
    } finally {
      setSaving(false);
    }
  }

  function handleExportJson() {
    if (!plan) return;
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `safarnama-itinerary-${plan.orderedDestinationSlugs.join('-') || 'india'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportJsonFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as TripPlanDto;
        if (!parsed || !Array.isArray(parsed.days) || !parsed.budget) {
          throw new Error('Invalid Safarnama itinerary JSON structure.');
        }
        setPlan(parsed);
        setIsReadOnlyShare(false);
        setTitle(parsed.title);
        setOriginLabel(parsed.originLabel);
        setSelectedSlugs(parsed.orderedDestinationSlugs);
        setTotalDays(parsed.totalDays);
        setTravellersCount(parsed.travellersCount);
        setPace(parsed.pace);
        setBudgetTier(parsed.budgetTier);
        setTransportPreference(parsed.transportPreference);
        setStatusNotice(
          locale === 'hi' ? 'JSON यात्रा योजना आयात की गई।' : 'Imported itinerary JSON successfully.',
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  const routeMapProps = useMemo(() => {
    if (!plan) {
      return {
        line: [] as GeoPoint[],
        stops: [] as RouteStopPin[],
        mapDests: destinations,
      };
    }

    const orderedMapDests = plan.orderedDestinationSlugs
      .map((slug) => destinations.find((d) => d.slug === slug))
      .filter((d): d is DestinationSummaryDto => Boolean(d));

    const line: GeoPoint[] = [
      plan.originCoordinates,
      ...orderedMapDests.map((d) => d.coordinates),
    ];

    const stops: RouteStopPin[] = orderedMapDests.map((d, idx) => ({
      orderLabel: String(idx + 1),
      title: d.name,
      coordinates: d.coordinates,
    }));

    return { line, stops, mapDests: orderedMapDests };
  }, [plan, destinations]);

  return (
    <div className="space-y-8">
      {isReadOnlyShare ? (
        <div className="rounded-lg border border-[#1E3A8A]/40 bg-[#F3EFE7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span className="font-medium text-[#1C1917]">{copy.sharedBanner}</span>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setIsReadOnlyShare(false);
              if (plan) {
                setPlan({ ...plan, id: undefined, shareSlug: undefined });
              }
            }}
          >
            {locale === 'hi' ? 'संपादन हेतु कॉपी बनाएं' : 'Duplicate as Editable Draft'}
          </Button>
        </div>
      ) : null}

      {/* Top Grid: Trip Configuration + Route Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleGeneratePreview();
          }}
          className="lg:col-span-6 rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-6 space-y-5"
        >
          {/* Presets */}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
              {copy.presetsLabel}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="min-h-[34px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-1 text-xs font-medium text-[#1C1917] hover:border-[#9A3412] cursor-pointer"
                >
                  {locale === 'hi' ? preset.labelHi : preset.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="planner-title"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]"
              >
                {locale === 'hi' ? 'यात्रा शीर्षक' : 'Journey Title'}
              </label>
              <input
                id="planner-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-sm text-[#1C1917]"
              />
            </div>

            <div>
              <label
                htmlFor="planner-origin"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]"
              >
                {copy.originLabel}
              </label>
              <select
                id="planner-origin"
                value={originLabel}
                onChange={(e) => setOriginLabel(e.target.value)}
                className="mt-1 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-sm text-[#1C1917]"
              >
                {ORIGIN_HUBS.map((hub) => (
                  <option key={hub.labelEn} value={hub.labelEn}>
                    {locale === 'hi' ? hub.labelHi : hub.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Destination Multi-Select */}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
              {copy.destinationsLabel}
            </p>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {destinations.map((dest) => {
                const checked = selectedSlugs.includes(dest.slug);
                return (
                  <label
                    key={dest.slug}
                    className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#9A3412] bg-[#FBF9F5] font-semibold text-[#1C1917]'
                        : 'border-[#D6CEBE] bg-[#FBF9F5]/60 text-[#57534E]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSlug(dest.slug)}
                      className="accent-[#9A3412]"
                    />
                    <span className="truncate">{dest.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="planner-days"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]"
              >
                {copy.daysLabel}
              </label>
              <input
                id="planner-days"
                type="number"
                min={1}
                max={21}
                value={totalDays}
                onChange={(e) => setTotalDays(Math.max(1, Math.min(21, Number(e.target.value) || 1)))}
                className="mt-1 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-sm tabular-nums text-[#1C1917]"
              />
            </div>

            <div>
              <label
                htmlFor="planner-travellers"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]"
              >
                {copy.travellersLabel}
              </label>
              <input
                id="planner-travellers"
                type="number"
                min={1}
                max={20}
                value={travellersCount}
                onChange={(e) =>
                  setTravellersCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))
                }
                className="mt-1 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-sm tabular-nums text-[#1C1917]"
              />
            </div>

            <div>
              <label
                htmlFor="planner-pace"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]"
              >
                {copy.paceLabel}
              </label>
              <select
                id="planner-pace"
                value={pace}
                onChange={(e) => setPace(e.target.value as TravelPace)}
                className="mt-1 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 text-xs text-[#1C1917]"
              >
                <option value="relaxed">{locale === 'hi' ? 'धीमी (Relaxed)' : 'Relaxed'}</option>
                <option value="balanced">{locale === 'hi' ? 'संतुलित (Balanced)' : 'Balanced'}</option>
                <option value="active">{locale === 'hi' ? 'तीव्र (Active)' : 'Active'}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="planner-tier"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]"
              >
                {copy.tierLabel}
              </label>
              <select
                id="planner-tier"
                value={budgetTier}
                onChange={(e) => setBudgetTier(e.target.value as BudgetTier)}
                className="mt-1 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 text-xs text-[#1C1917]"
              >
                <option value="budget">{locale === 'hi' ? 'किफ़ायती' : 'Budget'}</option>
                <option value="midrange">{locale === 'hi' ? 'मध्यम' : 'Mid-range'}</option>
                <option value="comfort">{locale === 'hi' ? 'आरामदायक' : 'Comfort'}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div>
              <label
                htmlFor="planner-transport"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]"
              >
                {copy.transportLabel}
              </label>
              <select
                id="planner-transport"
                value={transportPreference}
                onChange={(e) => setTransportPreference(e.target.value as TransportPreference)}
                className="mt-1 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-2.5 text-xs text-[#1C1917]"
              >
                <option value="rail_road">{locale === 'hi' ? 'रेल + सड़क' : 'Rail + Road'}</option>
                <option value="flight_assisted">
                  {locale === 'hi' ? 'उड़ान + स्थानीय' : 'Flight-Assisted'}
                </option>
                <option value="road_self">{locale === 'hi' ? 'स्वयं सड़क यात्रा' : 'Road / Cab'}</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#1C1917] pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={accessibilityRequired}
                onChange={(e) => setAccessibilityRequired(e.target.checked)}
                className="accent-[#9A3412]"
              />
              <span>{copy.accessibilityLabel}</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[#1C1917] pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={familyFriendly}
                onChange={(e) => setFamilyFriendly(e.target.checked)}
                className="accent-[#9A3412]"
              />
              <span>{copy.familyLabel}</span>
            </label>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <Button type="submit" disabled={generating}>
              <Route className="h-3.5 w-3.5" />
              {generating ? (locale === 'hi' ? 'गणना हो रही है…' : 'Generating…') : copy.generateButton}
            </Button>

            {plan ? (
              <Button
                type="button"
                variant="secondary"
                disabled={saving}
                onClick={() => void handleSaveAndShare()}
              >
                {shareUrlCopied ? (
                  <Check className="h-3.5 w-3.5 text-[#9A3412]" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                {saving ? copy.savingLabel : copy.saveShareButton}
              </Button>
            ) : null}
          </div>
        </form>

        {/* Map Route Visualization */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
              {copy.routeMapTitle}
            </h2>
            {plan ? (
              <span className="font-mono text-xs tabular-nums text-[#57534E]">
                {copy.estimatedDistance}: ~{plan.totalEstimatedDistanceKm} km
              </span>
            ) : null}
          </div>

          <SafarnamaMapCanvas
            config={mapConfig}
            destinations={routeMapProps.mapDests}
            anchorPoint={{ label: originHub.labelEn, coordinates: originHub.coordinates }}
            routeLineCoordinates={routeMapProps.line}
            routeStops={routeMapProps.stops}
            heightClassName="h-[380px]"
          />

          <p className="text-[11px] text-[#57534E]">{copy.nonLiveNotice}</p>
        </div>
      </div>

      {errorMsg ? (
        <ErrorState
          title={feedback.errorTitle}
          body={errorMsg}
          retryLabel={feedback.errorRetry}
          onRetry={() => void handleGeneratePreview()}
        />
      ) : null}

      {statusNotice ? (
        <div className="rounded-md border border-[#9A3412]/40 bg-[#F3EFE7] px-4 py-3 text-xs font-medium text-[#1C1917]">
          {statusNotice}
        </div>
      ) : null}

      {/* Generated Itinerary & Budget Output */}
      {plan ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Day-Wise Itinerary */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DDD0] pb-4">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#1C1917]">{plan.title}</h2>
                <p className="mt-1 font-mono text-xs text-[#57534E]">
                  {plan.originLabel} → {plan.orderedDestinationSlugs.join(' → ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="secondary" onClick={handleExportJson}>
                  <Download className="h-3.5 w-3.5" />
                  {copy.exportJson}
                </Button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportJsonFile}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  {copy.importJson}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
                    void handleGeneratePreview();
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {copy.resetLocal}
                </Button>
              </div>
            </div>

            {plan.warnings.length > 0 ? (
              <div className="rounded-lg border border-[#9A3412]/40 bg-[#F3EFE7] p-4 space-y-2 text-xs text-[#1C1917]">
                {plan.warnings.map((w, idx) => (
                  <p key={idx} className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-[#9A3412] shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </p>
                ))}
              </div>
            ) : null}

            <div className="space-y-5">
              {plan.days.map((day, dIdx) => (
                <section
                  key={day.dayNumber}
                  className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E4DDD0] pb-3">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#9A3412]">
                        {locale === 'hi' ? `दिन ${day.dayNumber}` : `Day ${day.dayNumber}`} ·{' '}
                        {day.focusDestinationName}
                      </p>
                      <h3 className="mt-0.5 font-display text-2xl font-semibold text-[#1C1917]">
                        {day.summary}
                      </h3>
                    </div>
                    <p className="font-mono text-xs tabular-nums text-[#57534E]">
                      ~{day.totalActivityHours} hrs · ~{day.totalTransitKm} km
                    </p>
                  </div>

                  {day.paceWarning ? (
                    <p className="rounded bg-[#F3EFE7] px-3 py-2 text-xs text-[#9A3412]">
                      {day.paceWarning}
                    </p>
                  ) : null}

                  <ol className="space-y-2.5">
                    {day.stops.map((stop, sIdx) => (
                      <li
                        key={stop.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border border-[#E4DDD0] bg-[#F3EFE7] px-4 py-3"
                      >
                        <div className="space-y-0.5">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                            {stop.categoryLabel} · ~{stop.estimatedVisitHours} hrs
                            {stop.transitDistanceFromPrevKm > 0
                              ? ` · ~${stop.transitDistanceFromPrevKm} km transit (~${stop.transitMinutesFromPrev} min est.)`
                              : ''}
                          </p>
                          <p className="text-sm font-semibold text-[#1C1917]">{stop.title}</p>
                          {stop.accessibilityNote ? (
                            <p className="text-[11px] text-[#57534E]">{stop.accessibilityNote}</p>
                          ) : null}
                        </div>

                        {!isReadOnlyShare ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label="Move stop up"
                              disabled={sIdx === 0}
                              onClick={() => moveStop(dIdx, sIdx, -1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] disabled:opacity-40 cursor-pointer"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Move stop down"
                              disabled={sIdx === day.stops.length - 1}
                              onClick={() => moveStop(dIdx, sIdx, 1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] disabled:opacity-40 cursor-pointer"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Remove stop"
                              onClick={() => removeStop(dIdx, sIdx)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#D6CEBE] bg-[#FBF9F5] text-[#9A3412] hover:bg-[#9A3412] hover:text-[#FBF9F5] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ol>

                  {!isReadOnlyShare ? (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={customStopTitles[dIdx] ?? ''}
                        onChange={(e) =>
                          setCustomStopTitles((prev) => ({ ...prev, [dIdx]: e.target.value }))
                        }
                        placeholder={copy.addStopPlaceholder}
                        className="flex-1 min-h-[36px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-xs text-[#1C1917]"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => addCustomStop(dIdx)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {copy.addStopButton}
                      </Button>
                    </div>
                  ) : null}
                </section>
              ))}
            </div>
          </div>

          {/* Right 5 Cols: Transparent INR Budget Breakdown */}
          <aside className="lg:col-span-5 rounded-lg border border-[#D6CEBE] bg-[#F3EFE7] p-6 space-y-5 lg:sticky lg:top-24">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#9A3412]">
                {plan.budget.currency} · {plan.budget.tier} · {plan.budget.travellersCount}{' '}
                {locale === 'hi' ? 'यात्री' : 'traveller(s)'} · {plan.budget.totalDays}{' '}
                {locale === 'hi' ? 'दिन' : 'days'}
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#1C1917]">
                {copy.budgetTitle}
              </h2>
            </div>

            <div className="rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-4 flex items-baseline justify-between">
              <div>
                <p className="text-xs text-[#57534E]">
                  {locale === 'hi' ? 'कुल अनुमानित योग' : 'Total Indicative Estimate'}
                </p>
                <p className="font-mono text-[11px] tabular-nums text-[#57534E] mt-0.5">
                  {formatInr(plan.budget.perPersonPerDayInr, locale)} /{' '}
                  {locale === 'hi' ? 'व्यक्ति / दिन' : 'person / day'}
                </p>
              </div>
              <p className="font-display text-3xl font-semibold tabular-nums text-[#9A3412]">
                {formatInr(plan.budget.totalEstimatedInr, locale)}
              </p>
            </div>

            <div className="space-y-3">
              {plan.budget.items.map((item) => (
                <div
                  key={item.category}
                  className="border-b border-[#D6CEBE] last:border-b-0 pb-3 last:pb-0"
                >
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-semibold text-[#1C1917]">
                      {locale === 'hi' ? item.labelHi : item.labelEn}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-[#1C1917]">
                      {formatInr(item.amountInr, locale)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#57534E]">{item.assumption}</p>
                </div>
              ))}
            </div>

            <div className="rounded-md border border-[#9A3412]/30 bg-[#FBF9F5] p-3.5 text-xs leading-relaxed text-[#57534E]">
              <p className="font-semibold text-[#1C1917]">{plan.budget.disclaimer}</p>
              <p className="mt-1 font-mono text-[10px]">
                Assumptions baseline: {plan.budget.assumptionsUpdatedAt}
              </p>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
