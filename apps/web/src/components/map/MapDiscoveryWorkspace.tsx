'use client';

import type {
  AttractionSummaryDto,
  DestinationSummaryDto,
  GeoPoint,
  Locale,
  MapClientConfigDto,
  StateSummaryDto,
  TourismCategoryDto,
} from '@safarnama/shared-types';
import { ArrowUpRight, Compass, List, LocateFixed, Map as MapIcon, Route } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SafeEditorialImage } from '@/components/editorial/SafeEditorialImage';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/StateFeedback';
import { createBrowserApiClient } from '@/lib/api';
import { WEB_COPY } from '@/lib/i18n';
import { SafarnamaMapCanvas } from './SafarnamaMapCanvas';

interface MapDiscoveryWorkspaceProps {
  locale: Locale;
  mapConfig: MapClientConfigDto;
  initialDestinations: DestinationSummaryDto[];
  initialAttractions: AttractionSummaryDto[];
  states: StateSummaryDto[];
  categories: TourismCategoryDto[];
  initialStateCode?: string;
  initialDestSlug?: string;
}

const MANUAL_HUBS: Array<{ labelEn: string; labelHi: string; coordinates: GeoPoint }> = [
  { labelEn: 'New Delhi (Central Hub)', labelHi: 'नई दिल्ली', coordinates: { lat: 28.6139, lng: 77.209 } },
  { labelEn: 'Bengaluru (South Hub)', labelHi: 'बेंगलुरु', coordinates: { lat: 12.9716, lng: 77.5946 } },
  { labelEn: 'Jaipur (Rajasthan)', labelHi: 'जयपुर', coordinates: { lat: 26.9124, lng: 75.7873 } },
  { labelEn: 'Guwahati (Northeast)', labelHi: 'गुवाहाटी', coordinates: { lat: 26.1445, lng: 91.7362 } },
  { labelEn: 'Bhubaneswar (East)', labelHi: 'भुवनेश्वर', coordinates: { lat: 20.2961, lng: 85.8245 } },
  { labelEn: 'Kochi (Kerala)', labelHi: 'कोच्चि', coordinates: { lat: 9.9312, lng: 76.2673 } },
];

export function MapDiscoveryWorkspace({
  locale,
  mapConfig,
  initialDestinations,
  initialAttractions,
  states,
  categories,
  initialStateCode = '',
  initialDestSlug = '',
}: MapDiscoveryWorkspaceProps) {
  const copy = WEB_COPY[locale].mapPage;
  const feedback = WEB_COPY[locale].states;

  const [mobileView, setMobileView] = useState<'map' | 'list'>('map');
  const [stateCode, setStateCode] = useState(initialStateCode);
  const [category, setCategory] = useState('');
  const [radiusKm, setRadiusKm] = useState(500);
  const [destinations, setDestinations] = useState<DestinationSummaryDto[]>(initialDestinations);
  const [attractions, setAttractions] = useState<AttractionSummaryDto[]>(initialAttractions);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    initialDestSlug || initialDestinations[0]?.slug || null,
  );
  const [focusCenter, setFocusCenter] = useState<GeoPoint | null>(null);
  const [focusZoom, setFocusZoom] = useState<number>(mapConfig.defaultZoom);
  const [anchorPoint, setAnchorPoint] = useState<{ label: string; coordinates: GeoPoint } | null>(
    null,
  );
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [showManualFallback, setShowManualFallback] = useState(false);

  const selectedDestination = destinations.find((d) => d.slug === selectedSlug) ?? destinations[0] ?? null;

  useEffect(() => {
    const dest = initialDestinations.find((d) => d.slug === initialDestSlug);
    if (dest) {
      setFocusCenter(dest.coordinates);
      setFocusZoom(6.2);
    } else if (initialStateCode) {
      const st = states.find((s) => s.code === initialStateCode);
      if (st) {
        setFocusCenter(st.centroid);
        setFocusZoom(6.0);
      }
    }
  }, []);

  async function applyFilters(nextState: string, nextCat: string) {
    const api = createBrowserApiClient();
    const res = await api.getDestinations({
      locale,
      ...(nextState ? { stateCode: nextState } : {}),
      ...(nextCat ? { category: nextCat } : {}),
      limit: 50,
    });
    if (res.success) {
      setDestinations(res.data.items);
      if (res.data.items[0]) {
        setSelectedSlug(res.data.items[0].slug);
        setFocusCenter(res.data.items[0].coordinates);
        setFocusZoom(5.8);
      } else if (nextState) {
        const st = states.find((s) => s.code === nextState);
        if (st) {
          setFocusCenter(st.centroid);
          setFocusZoom(6.0);
        }
      }
    }
  }

  async function searchNearbyFromAnchor(label: string, coords: GeoPoint, nextRadius: number) {
    setAnchorPoint({ label, coordinates: coords });
    setFocusCenter(coords);
    setFocusZoom(5.6);

    const api = createBrowserApiClient();
    const [destRes, attrRes] = await Promise.all([
      api.getNearbyDestinations({
        lat: coords.lat,
        lng: coords.lng,
        radiusKm: nextRadius,
        limit: 20,
        locale,
      }),
      api.getAttractions({
        lat: coords.lat,
        lng: coords.lng,
        radiusKm: Math.min(500, nextRadius),
        locale,
        limit: 20,
      }),
    ]);

    if (destRes.success) {
      setDestinations(destRes.data);
      setSelectedSlug(destRes.data[0]?.slug ?? null);
    }
    if (attrRes.success) {
      setAttractions(attrRes.data.items);
    }
  }

  function handleRequestLocation() {
    setGeoNotice(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoNotice(copy.locateDenied);
      setShowManualFallback(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        void searchNearbyFromAnchor(
          locale === 'hi' ? 'आपकी वर्तमान स्थिति' : 'Your Browser Location',
          coords,
          radiusKm,
        );
      },
      () => {
        setGeoNotice(copy.locateDenied);
        setShowManualFallback(true);
      },
      { enableHighAccuracy: false, timeout: 6000 },
    );
  }

  const nearbySelectedAttractions = selectedDestination
    ? attractions.filter((a) => a.destinationSlug === selectedDestination.slug)
    : [];

  return (
    <div className="space-y-6">
      {/* Compact Controls Toolbar */}
      <div className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label
              htmlFor="map-state-filter"
              className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]"
            >
              {copy.stateFilter}
            </label>
            <select
              id="map-state-filter"
              value={stateCode}
              onChange={(e) => {
                const val = e.target.value;
                setStateCode(val);
                void applyFilters(val, category);
              }}
              className="mt-1 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-xs text-[#1C1917]"
            >
              <option value="">{WEB_COPY[locale].statesPage.allTypes}</option>
              {states.map((st) => (
                <option key={st.code} value={st.code}>
                  {locale === 'hi' ? st.nameHi : st.nameEn} ({st.code})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="map-cat-filter"
              className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]"
            >
              {copy.categoryFilter}
            </label>
            <select
              id="map-cat-filter"
              value={category}
              onChange={(e) => {
                const val = e.target.value;
                setCategory(val);
                void applyFilters(stateCode, val);
              }}
              className="mt-1 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-xs text-[#1C1917]"
            >
              <option value="">{WEB_COPY[locale].homeSections.allCategories}</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {locale === 'hi' ? cat.labelHi : cat.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="map-radius-slider"
              className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]"
            >
              {copy.radiusLabel}: <span className="tabular-nums text-[#1C1917]">{radiusKm} km</span>
            </label>
            <input
              id="map-radius-slider"
              type="range"
              min={100}
              max={1500}
              step={100}
              value={radiusKm}
              onChange={(e) => {
                const next = Number(e.target.value);
                setRadiusKm(next);
                if (anchorPoint) {
                  void searchNearbyFromAnchor(anchorPoint.label, anchorPoint.coordinates, next);
                }
              }}
              className="mt-2 w-full accent-[#9A3412]"
            />
          </div>

          <div className="md:col-span-3 flex flex-wrap items-center gap-2 justify-end">
            <Button type="button" variant="secondary" onClick={handleRequestLocation}>
              <LocateFixed className="h-3.5 w-3.5 text-[#1E3A8A]" />
              {copy.locateButton}
            </Button>
          </div>
        </div>

        <p className="text-[11px] text-[#57534E]">{copy.locateExplainer}</p>

        {geoNotice || showManualFallback ? (
          <div className="rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <span className="text-[#9A3412]">{geoNotice || copy.locateDenied}</span>
            <select
              aria-label={copy.manualAnchorLabel}
              defaultValue=""
              onChange={(e) => {
                const hub = MANUAL_HUBS.find((h) => h.labelEn === e.target.value);
                if (hub) {
                  void searchNearbyFromAnchor(
                    locale === 'hi' ? hub.labelHi : hub.labelEn,
                    hub.coordinates,
                    radiusKm,
                  );
                }
              }}
              className="min-h-[36px] rounded-md border border-[#D6CEBE] bg-[#F3EFE7] px-3 text-xs text-[#1C1917]"
            >
              <option value="" disabled>
                {copy.manualAnchorLabel}
              </option>
              {MANUAL_HUBS.map((hub) => (
                <option key={hub.labelEn} value={hub.labelEn}>
                  {locale === 'hi' ? hub.labelHi : hub.labelEn}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      {/* Mobile Map / List Switcher */}
      <div className="flex lg:hidden rounded-md border border-[#D6CEBE] bg-[#F3EFE7] p-1">
        <button
          type="button"
          onClick={() => setMobileView('map')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded py-2 text-xs font-semibold ${
            mobileView === 'map' ? 'bg-[#FBF9F5] text-[#9A3412] shadow-sm' : 'text-[#57534E]'
          }`}
        >
          <MapIcon className="h-3.5 w-3.5" />
          {copy.mapToggle}
        </button>
        <button
          type="button"
          onClick={() => setMobileView('list')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded py-2 text-xs font-semibold ${
            mobileView === 'list' ? 'bg-[#FBF9F5] text-[#9A3412] shadow-sm' : 'text-[#57534E]'
          }`}
        >
          <List className="h-3.5 w-3.5" />
          {copy.listToggle} ({destinations.length})
        </button>
      </div>

      {/* Synchronized Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`lg:col-span-7 ${mobileView === 'map' ? 'block' : 'hidden lg:block'}`}>
          <SafarnamaMapCanvas
            config={mapConfig}
            destinations={destinations}
            attractions={attractions}
            selectedDestinationSlug={selectedDestination?.slug ?? null}
            focusCenter={focusCenter}
            focusZoom={focusZoom}
            anchorPoint={anchorPoint}
            onSelectDestination={(slug) => {
              setSelectedSlug(slug);
              const found = destinations.find((d) => d.slug === slug);
              if (found) {
                setFocusCenter(found.coordinates);
                setFocusZoom(6.2);
              }
            }}
          />
        </div>

        <div
          className={`lg:col-span-5 space-y-5 ${
            mobileView === 'list' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Selected Destination Preview Panel */}
          {selectedDestination ? (
            <article className="overflow-hidden rounded-lg border border-[#D6CEBE] bg-[#FBF9F5]">
              <div className="aspect-[16/9] overflow-hidden border-b border-[#E4DDD0]">
                <SafeEditorialImage
                  src={selectedDestination.heroImageUrl}
                  alt={selectedDestination.heroAltText || selectedDestination.name}
                />
              </div>
              <div className="p-5 space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#9A3412]">
                  {locale === 'hi'
                    ? selectedDestination.stateNameHi
                    : selectedDestination.stateNameEn}{' '}
                  · {selectedDestination.primaryCategorySlug}
                  {selectedDestination.distanceKm !== undefined
                    ? ` · ${selectedDestination.distanceKm} km away`
                    : ''}
                </p>
                <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
                  {selectedDestination.name}
                </h2>
                <p className="text-xs leading-relaxed text-[#57534E]">
                  {selectedDestination.tagline}
                </p>

                {nearbySelectedAttractions.length > 0 ? (
                  <div className="pt-2 border-t border-[#E4DDD0]">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                      {copy.nearbyAttractions}
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-[#1C1917]">
                      {nearbySelectedAttractions.map((attr) => (
                        <li key={attr.slug} className="flex items-center gap-1.5">
                          <Compass className="h-3 w-3 text-[#1E3A8A] shrink-0" />
                          <span>{attr.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="pt-3 flex flex-wrap gap-2">
                  <Link
                    href={`/${locale}/destinations/${selectedDestination.slug}`}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md bg-[#9A3412] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#7C2D12]"
                  >
                    {copy.openDossier}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/${locale}/planner?dest=${selectedDestination.slug}`}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#F3EFE7] px-4 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#E4DDD0]"
                  >
                    <Route className="h-3.5 w-3.5" />
                    {copy.planHere}
                  </Link>
                </div>
              </div>
            </article>
          ) : (
            <EmptyState title={feedback.emptyTitle} body={feedback.emptyBody} />
          )}

          {/* Scrollable Synchronized Marker List */}
          {destinations.length > 0 ? (
            <div className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-3 space-y-2 max-h-[280px] overflow-y-auto">
              {destinations.map((dest) => {
                const isSelected = dest.slug === selectedDestination?.slug;
                return (
                  <button
                    key={dest.slug}
                    type="button"
                    onClick={() => {
                      setSelectedSlug(dest.slug);
                      setFocusCenter(dest.coordinates);
                      setFocusZoom(6.2);
                    }}
                    className={`w-full text-left rounded-md border px-3.5 py-2.5 text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#9A3412] bg-[#FBF9F5]'
                        : 'border-transparent hover:border-[#D6CEBE] hover:bg-[#FBF9F5]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1C1917]">{dest.name}</span>
                      <span className="font-mono text-[11px] text-[#57534E]">
                        {dest.distanceKm !== undefined
                          ? `${dest.distanceKm} km`
                          : dest.stateCode}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#57534E] truncate">{dest.tagline}</p>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
