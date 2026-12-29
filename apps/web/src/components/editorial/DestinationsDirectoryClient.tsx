'use client';

import type {
  DestinationSummaryDto,
  Locale,
  PaginationMeta,
  StateSummaryDto,
  TourismCategoryDto,
} from '@safarnama/shared-types';
import { ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState } from '@/components/ui/StateFeedback';
import { createBrowserApiClient } from '@/lib/api';
import { WEB_COPY } from '@/lib/i18n';
import { DestinationCard } from './DestinationCard';

interface RegionOption {
  slug: string;
  nameEn: string;
  nameHi: string;
}

interface DestinationsDirectoryClientProps {
  locale: Locale;
  initialItems: DestinationSummaryDto[];
  initialPagination: PaginationMeta;
  states: StateSummaryDto[];
  categories: TourismCategoryDto[];
  regions: RegionOption[];
  initialFilters: {
    q: string;
    stateCode: string;
    category: string;
    region: string;
    season: '' | 'winter' | 'summer' | 'monsoon';
    page: number;
  };
}

export function DestinationsDirectoryClient({
  locale,
  initialItems,
  initialPagination,
  states,
  categories,
  regions,
  initialFilters,
}: DestinationsDirectoryClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const copy = WEB_COPY[locale].destinationsPage;
  const homeCopy = WEB_COPY[locale].homeSections;
  const feedback = WEB_COPY[locale].states;

  const [q, setQ] = useState(initialFilters.q);
  const [stateCode, setStateCode] = useState(initialFilters.stateCode);
  const [category, setCategory] = useState(initialFilters.category);
  const [region, setRegion] = useState(initialFilters.region);
  const [season, setSeason] = useState<'' | 'winter' | 'summer' | 'monsoon'>(initialFilters.season);
  const [page, setPage] = useState(initialFilters.page);

  const [items, setItems] = useState<DestinationSummaryDto[]>(initialItems);
  const [pagination, setPagination] = useState<PaginationMeta>(initialPagination);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync if URL query parameters change from external navigation
  useEffect(() => {
    const spQ = searchParams?.get('q') ?? '';
    const spState = searchParams?.get('stateCode') ?? '';
    const spCat = searchParams?.get('category') ?? '';
    const spReg = searchParams?.get('region') ?? '';
    const spSeasonRaw = searchParams?.get('season') ?? '';
    const spSeason =
      spSeasonRaw === 'winter' || spSeasonRaw === 'summer' || spSeasonRaw === 'monsoon'
        ? spSeasonRaw
        : '';
    const spPage = Math.max(1, Number(searchParams?.get('page') ?? '1') || 1);

    setQ(spQ);
    setStateCode(spState);
    setCategory(spCat);
    setRegion(spReg);
    setSeason(spSeason);
    setPage(spPage);
  }, [searchParams]);

  async function fetchDirectory(next: {
    q: string;
    stateCode: string;
    category: string;
    region: string;
    season: '' | 'winter' | 'summer' | 'monsoon';
    page: number;
  }) {
    setLoading(true);
    setErrorMsg(null);

    const sp = new URLSearchParams();
    if (next.q.trim()) sp.set('q', next.q.trim());
    if (next.stateCode) sp.set('stateCode', next.stateCode);
    if (next.category) sp.set('category', next.category);
    if (next.region) sp.set('region', next.region);
    if (next.season) sp.set('season', next.season);
    if (next.page > 1) sp.set('page', String(next.page));
    const qs = sp.toString();
    router.replace(`/${locale}/destinations${qs ? `?${qs}` : ''}`, { scroll: false });

    try {
      const api = createBrowserApiClient();
      const res = await api.getDestinations({
        locale,
        ...(next.q.trim() ? { q: next.q.trim() } : {}),
        ...(next.stateCode ? { stateCode: next.stateCode } : {}),
        ...(next.category ? { category: next.category } : {}),
        ...(next.region ? { region: next.region } : {}),
        ...(next.season ? { season: next.season } : {}),
        page: next.page,
        limit: 9,
      });

      if (res.success) {
        setItems(res.data.items);
        setPagination(res.data.pagination);
      } else {
        setErrorMsg(res.error.message);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : feedback.errorTitle);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    const clean = { q: '', stateCode: '', category: '', region: '', season: '' as const, page: 1 };
    setQ('');
    setStateCode('');
    setCategory('');
    setRegion('');
    setSeason('');
    setPage(1);
    void fetchDirectory(clean);
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void fetchDirectory({ q, stateCode, category, region, season, page: 1 });
        }}
        className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={WEB_COPY[locale].hero.searchPlaceholder}
              aria-label={WEB_COPY[locale].hero.searchPlaceholder}
              className="w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] pl-9 pr-3 text-sm text-[#1C1917]"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label={copy.filterState}
              value={stateCode}
              onChange={(e) => {
                const val = e.target.value;
                setStateCode(val);
                void fetchDirectory({ q, stateCode: val, category, region, season, page: 1 });
              }}
              className="w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-xs text-[#1C1917]"
            >
              <option value="">{copy.filterState}</option>
              {states.map((st) => (
                <option key={st.code} value={st.code}>
                  {locale === 'hi' ? st.nameHi : st.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label={copy.filterCategory}
              value={category}
              onChange={(e) => {
                const val = e.target.value;
                setCategory(val);
                void fetchDirectory({ q, stateCode, category: val, region, season, page: 1 });
              }}
              className="w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-xs text-[#1C1917]"
            >
              <option value="">{homeCopy.allCategories}</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {locale === 'hi' ? cat.labelHi : cat.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label={copy.filterRegion}
              value={region}
              onChange={(e) => {
                const val = e.target.value;
                setRegion(val);
                void fetchDirectory({ q, stateCode, category, region: val, season, page: 1 });
              }}
              className="w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-xs text-[#1C1917]"
            >
              <option value="">{homeCopy.allRegions}</option>
              {regions.map((reg) => (
                <option key={reg.slug} value={reg.slug}>
                  {locale === 'hi' ? reg.nameHi : reg.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label={copy.filterSeason}
              value={season}
              onChange={(e) => {
                const val = e.target.value as '' | 'winter' | 'summer' | 'monsoon';
                setSeason(val);
                void fetchDirectory({ q, stateCode, category, region, season: val, page: 1 });
              }}
              className="w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-xs text-[#1C1917]"
            >
              <option value="">{homeCopy.seasonAll}</option>
              <option value="winter">{homeCopy.seasonWinter}</option>
              <option value="summer">{homeCopy.seasonSummer}</option>
              <option value="monsoon">{homeCopy.seasonMonsoon}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="font-mono text-xs tabular-nums text-[#57534E]">
            {pagination.total} {copy.resultsCount}
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" onClick={handleReset}>
              <RotateCcw className="h-3.5 w-3.5" />
              {copy.resetFilters}
            </Button>
            <Button type="submit">{WEB_COPY[locale].hero.searchButton}</Button>
          </div>
        </div>
      </form>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-lg border border-[#E4DDD0] bg-[#F3EFE7]"
            />
          ))}
        </div>
      ) : errorMsg ? (
        <ErrorState
          title={feedback.errorTitle}
          body={errorMsg}
          retryLabel={feedback.errorRetry}
          onRetry={() => void fetchDirectory({ q, stateCode, category, region, season, page })}
        />
      ) : items.length === 0 ? (
        <EmptyState title={feedback.emptyTitle} body={feedback.emptyBody} />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((dest) => (
              <DestinationCard key={dest.slug} destination={dest} locale={locale} />
            ))}
          </div>

          {pagination.totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-[#E4DDD0] pt-6">
              <Button
                type="button"
                variant="secondary"
                disabled={pagination.page <= 1}
                onClick={() =>
                  void fetchDirectory({
                    q,
                    stateCode,
                    category,
                    region,
                    season,
                    page: pagination.page - 1,
                  })
                }
              >
                <ChevronLeft className="h-4 w-4" />
                {copy.prevPage}
              </Button>

              <span className="font-mono text-xs tabular-nums text-[#57534E]">
                {pagination.page} / {pagination.totalPages}
              </span>

              <Button
                type="button"
                variant="secondary"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  void fetchDirectory({
                    q,
                    stateCode,
                    category,
                    region,
                    season,
                    page: pagination.page + 1,
                  })
                }
              >
                {copy.nextPage}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
