'use client';

import type { IndianRegion, Locale, StateSummaryDto, TerritoryType } from '@safarnama/shared-types';
import { ArrowUpRight, MapPin, Search } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/ui/StateFeedback';
import { WEB_COPY } from '@/lib/i18n';

interface StatesExplorerClientProps {
  locale: Locale;
  states: StateSummaryDto[];
}

const REGIONS: readonly IndianRegion[] = [
  'North',
  'South',
  'East',
  'West',
  'Central',
  'Northeast',
  'Islands',
];

export function StatesExplorerClient({ locale, states }: StatesExplorerClientProps) {
  const copy = WEB_COPY[locale].statesPage;
  const feedback = WEB_COPY[locale].states;

  const [territoryFilter, setTerritoryFilter] = useState<'all' | TerritoryType>('all');
  const [regionFilter, setRegionFilter] = useState<'all' | IndianRegion>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return states.filter((s) => {
      if (territoryFilter !== 'all' && s.territoryType !== territoryFilter) return false;
      if (regionFilter !== 'all' && s.region !== regionFilter) return false;
      if (q) {
        const hay = `${s.nameEn} ${s.nameHi} ${s.capitalEn} ${s.capitalHi} ${s.code} ${s.highlightsEn ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [states, territoryFilter, regionFilter, query]);

  return (
    <div className="space-y-8">
      <div className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: copy.allTypes },
              { id: 'state', label: copy.statesOnly },
              { id: 'ut', label: copy.utsOnly },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTerritoryFilter(t.id)}
              className={`min-h-[38px] rounded-md border px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                territoryFilter === t.id
                  ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                  : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#E4DDD0]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchPlaceholder}
              className="w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] pl-9 pr-3 text-sm text-[#1C1917]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="Filter by region"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value as 'all' | IndianRegion)}
              className="w-full min-h-[40px] rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 text-xs text-[#1C1917]"
            >
              <option value="all">{WEB_COPY[locale].homeSections.allRegions}</option>
              {REGIONS.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex items-center justify-end font-mono text-xs tabular-nums text-[#57534E]">
            {filtered.length} / {states.length}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={feedback.emptyTitle} body={feedback.emptyBody} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((st) => {
            const name = locale === 'hi' ? st.nameHi : st.nameEn;
            const capital = locale === 'hi' ? st.capitalHi : st.capitalEn;
            const highlights = locale === 'hi' ? st.highlightsHi : st.highlightsEn;

            return (
              <article
                key={st.code}
                className="flex flex-col justify-between rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-5 hover:border-[#9A3412]/50 transition-colors"
              >
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#57534E]">
                    {st.code} · {st.territoryType === 'state' ? 'State' : 'Union Territory'} ·{' '}
                    {st.region}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#1C1917]">
                    {name}
                  </h2>
                  <p className="mt-1 text-xs text-[#57534E]">
                    {copy.capitalLabel}: <span className="font-medium text-[#1C1917]">{capital}</span>
                  </p>
                  {highlights ? (
                    <p className="mt-3 text-xs leading-relaxed text-[#57534E]">{highlights}</p>
                  ) : null}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E4DDD0] pt-3.5 text-xs">
                  <Link
                    href={`/${locale}/map?stateCode=${st.code}`}
                    className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {copy.viewOnMap}
                  </Link>

                  <Link
                    href={`/${locale}/destinations?stateCode=${st.code}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#9A3412] hover:text-[#7C2D12]"
                  >
                    {st.publishedDestinationCount > 0
                      ? `${copy.exploreState} (${st.publishedDestinationCount})`
                      : copy.exploreState}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
