'use client';

import type { DestinationSummaryDto, Locale, StateSummaryDto } from '@safarnama/shared-types';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { WEB_COPY } from '@/lib/i18n';

interface HeroSearchAutocompleteProps {
  locale: Locale;
  initialDestinations: DestinationSummaryDto[];
  states: StateSummaryDto[];
}

export function HeroSearchAutocomplete({
  locale,
  initialDestinations,
  states,
}: HeroSearchAutocompleteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const copy = WEB_COPY[locale].hero;

  const suggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return {
        destinations: initialDestinations.slice(0, 4),
        states: [] as StateSummaryDto[],
      };
    }

    const matchedDest = initialDestinations
      .filter((d) => {
        const hay = `${d.name} ${d.tagline} ${d.stateNameEn} ${d.stateNameHi} ${d.primaryCategorySlug}`.toLowerCase();
        return hay.includes(trimmed);
      })
      .slice(0, 5);

    const matchedStates = states
      .filter((s) => {
        const hay = `${s.nameEn} ${s.nameHi} ${s.capitalEn} ${s.code}`.toLowerCase();
        return hay.includes(trimmed);
      })
      .slice(0, 4);

    return { destinations: matchedDest, states: matchedStates };
  }, [initialDestinations, query, states]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push(`/${locale}/destinations`);
      return;
    }
    router.push(`/${locale}/destinations?q=${encodeURIComponent(trimmed)}`);
  }

  const showDropdown =
    focused && (suggestions.destinations.length > 0 || suggestions.states.length > 0);

  return (
    <div className="relative w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label={copy.searchButton}
        className="flex flex-col sm:flex-row gap-2 rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] p-2 shadow-sm"
      >
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]"
          />
          <input
            type="search"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setTimeout(() => setFocused(false), 180);
            }}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="w-full min-h-[42px] rounded-md bg-transparent pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#57534E]/80 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#9A3412] px-5 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {copy.searchButton}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      {showDropdown ? (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-30 mt-2 rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] p-2 shadow-lg"
        >
          {suggestions.destinations.length > 0 ? (
            <div>
              <p className="px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                {locale === 'hi' ? 'प्रकाशित गंतव्य' : 'Published Destinations'}
              </p>
              {suggestions.destinations.map((dest) => (
                <Link
                  key={dest.slug}
                  href={`/${locale}/destinations/${dest.slug}`}
                  className="flex items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-[#F3EFE7] transition-colors"
                >
                  <div>
                    <span className="font-semibold text-[#1C1917]">{dest.name}</span>
                    <span className="ml-2 text-xs text-[#57534E]">
                      {locale === 'hi' ? dest.stateNameHi : dest.stateNameEn} ·{' '}
                      {dest.primaryCategorySlug}
                    </span>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-[#9A3412]" />
                </Link>
              ))}
            </div>
          ) : null}

          {suggestions.states.length > 0 ? (
            <div className="mt-1 border-t border-[#E4DDD0] pt-1">
              <p className="px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                {locale === 'hi' ? 'राज्य एवं केंद्र शासित प्रदेश' : 'States & Union Territories'}
              </p>
              {suggestions.states.map((st) => (
                <Link
                  key={st.code}
                  href={`/${locale}/destinations?stateCode=${st.code}`}
                  className="flex items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-[#F3EFE7] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#1E3A8A]" />
                    <span className="font-medium text-[#1C1917]">
                      {locale === 'hi' ? st.nameHi : st.nameEn}
                    </span>
                    <span className="font-mono text-[11px] text-[#57534E]">({st.code})</span>
                  </div>
                  <span className="text-xs text-[#57534E]">
                    {st.publishedDestinationCount}{' '}
                    {locale === 'hi' ? 'गंतव्य' : 'dossiers'}
                  </span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
