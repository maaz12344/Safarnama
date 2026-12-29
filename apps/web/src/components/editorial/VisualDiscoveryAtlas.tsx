'use client';

import type {
  DestinationSummaryDto,
  Locale,
  TourismCategoryDto,
} from '@safarnama/shared-types';
import { useEffect, useRef, useState } from 'react';
import { EmptyState, ErrorState } from '@/components/ui/StateFeedback';
import { createBrowserApiClient } from '@/lib/api';
import { WEB_COPY } from '@/lib/i18n';
import { DestinationCard } from './DestinationCard';

interface RegionOption {
  slug: string;
  nameEn: string;
  nameHi: string;
}

interface VisualDiscoveryAtlasProps {
  locale: Locale;
  initialDestinations: DestinationSummaryDto[];
  categories: TourismCategoryDto[];
  regions: RegionOption[];
}

export function VisualDiscoveryAtlas({
  locale,
  initialDestinations,
  categories,
  regions,
}: VisualDiscoveryAtlasProps) {
  const copy = WEB_COPY[locale].homeSections;
  const feedback = WEB_COPY[locale].states;

  const [selectedRegion, setSelectedRegion] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSeason, setSelectedSeason] = useState<'winter' | 'summer' | 'monsoon' | ''>('');
  const [items, setItems] = useState<DestinationSummaryDto[]>(initialDestinations);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const didMount = useRef(false);

  async function loadFiltered(
    region: string,
    category: string,
    season: 'winter' | 'summer' | 'monsoon' | '',
  ) {
    setLoading(true);
    setErrorMsg(null);
    try {
      const api = createBrowserApiClient();
      const res = await api.getDestinations({
        locale,
        ...(region ? { region } : {}),
        ...(category ? { category } : {}),
        ...(season ? { season } : {}),
        limit: 12,
      });
      if (res.success) {
        setItems(res.data.items);
      } else {
        setErrorMsg(res.error.message);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : feedback.errorTitle);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    void loadFiltered(selectedRegion, selectedCategory, selectedSeason);
  }, [selectedRegion, selectedCategory, selectedSeason, locale]);

  const highlightedCategories = categories.filter((c) =>
    ['heritage', 'spiritual', 'eco', 'mountain', 'cultural', 'culinary', 'craft', 'adventure'].includes(
      c.slug,
    ),
  );

  return (
    <section aria-labelledby="visual-atlas-heading" className="py-14 border-t border-[#E4DDD0]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="visual-atlas-heading" className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
            {copy.atlasTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#57534E]">{copy.atlasSubtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: '', label: copy.seasonAll },
              { id: 'winter', label: copy.seasonWinter },
              { id: 'summer', label: copy.seasonSummer },
              { id: 'monsoon', label: copy.seasonMonsoon },
            ] as const
          ).map((s) => (
            <button
              key={s.id || 'all-season'}
              type="button"
              onClick={() => setSelectedSeason(s.id)}
              className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                selectedSeason === s.id
                  ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                  : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EFE7]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-4">
        <div>
          <label
            htmlFor="atlas-region-select"
            className="block font-mono text-[11px] uppercase tracking-wider text-[#57534E]"
          >
            {locale === 'hi' ? 'भौगोलिक क्षेत्र' : 'Geographical Region'}
          </label>
          <select
            id="atlas-region-select"
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-sm text-[#1C1917]"
          >
            <option value="">{copy.allRegions}</option>
            {regions.map((r) => (
              <option key={r.slug} value={r.slug}>
                {locale === 'hi' ? r.nameHi : r.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="atlas-category-select"
            className="block font-mono text-[11px] uppercase tracking-wider text-[#57534E]"
          >
            {locale === 'hi' ? 'पर्यटन विषय' : 'Tourism Theme'}
          </label>
          <select
            id="atlas-category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="mt-1.5 w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-sm text-[#1C1917]"
          >
            <option value="">{copy.allCategories}</option>
            {highlightedCategories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {locale === 'hi' ? c.labelHi : c.labelEn}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-lg border border-[#E4DDD0] bg-[#F3EFE7]"
            />
          ))}
        </div>
      ) : errorMsg ? (
        <div className="mt-8">
          <ErrorState
            title={feedback.errorTitle}
            body={errorMsg}
            retryLabel={feedback.errorRetry}
            onRetry={() => void loadFiltered(selectedRegion, selectedCategory, selectedSeason)}
          />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8">
          <EmptyState title={feedback.emptyTitle} body={feedback.emptyBody} />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((dest) => (
            <DestinationCard key={dest.slug} destination={dest} locale={locale} />
          ))}
        </div>
      )}
    </section>
  );
}
