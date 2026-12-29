import type {
  DestinationSummaryDto,
  PaginationMeta,
  StateSummaryDto,
  TourismCategoryDto,
} from '@safarnama/shared-types';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DestinationsDirectoryClient } from '@/components/editorial/DestinationsDirectoryClient';
import { Container } from '@/components/ui/Container';
import { createServerApiClient } from '@/lib/api';
import { resolveLocale, WEB_COPY } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const copy = WEB_COPY[locale].destinationsPage;
  return {
    title: `${copy.title} | ${WEB_COPY[locale].brand}`,
    description: copy.subtitle,
  };
}

export default async function DestinationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: rawLocale } = await params;
  const sp = await searchParams;
  const locale = resolveLocale(rawLocale);
  const copy = WEB_COPY[locale].destinationsPage;

  const q = typeof sp.q === 'string' ? sp.q : '';
  const stateCode = typeof sp.stateCode === 'string' ? sp.stateCode.toUpperCase() : '';
  const category = typeof sp.category === 'string' ? sp.category : '';
  const region = typeof sp.region === 'string' ? sp.region : '';
  const rawSeason = typeof sp.season === 'string' ? sp.season : '';
  const season =
    rawSeason === 'winter' || rawSeason === 'summer' || rawSeason === 'monsoon'
      ? rawSeason
      : '';
  const page = Math.max(1, Number(typeof sp.page === 'string' ? sp.page : '1') || 1);

  const api = createServerApiClient();
  const [destRes, statesRes, catRes, regionRes] = await Promise.allSettled([
    api.getDestinations({
      locale,
      ...(q ? { q } : {}),
      ...(stateCode ? { stateCode } : {}),
      ...(category ? { category } : {}),
      ...(region ? { region } : {}),
      ...(season ? { season } : {}),
      page,
      limit: 9,
    }),
    api.getStates({ limit: 50 }),
    api.getCategories(),
    fetch(
      `${(process.env.INTERNAL_API_URL || 'http://127.0.0.1:4000').replace(/\/$/, '')}/api/v1/regions`,
      { cache: 'no-store' },
    ).then((r) => r.json()),
  ]);

  const initialItems: DestinationSummaryDto[] =
    destRes.status === 'fulfilled' && destRes.value.success ? destRes.value.data.items : [];
  const initialPagination: PaginationMeta =
    destRes.status === 'fulfilled' && destRes.value.success
      ? destRes.value.data.pagination
      : { page: 1, limit: 9, total: 0, totalPages: 1 };
  const states: StateSummaryDto[] =
    statesRes.status === 'fulfilled' && statesRes.value.success ? statesRes.value.data.items : [];
  const categories: TourismCategoryDto[] =
    catRes.status === 'fulfilled' && catRes.value.success ? catRes.value.data : [];
  const regions: Array<{ slug: string; nameEn: string; nameHi: string }> =
    regionRes.status === 'fulfilled' && regionRes.value?.success ? regionRes.value.data : [];

  return (
    <Container className="py-12">
      <div className="max-w-3xl pb-8">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#9A3412]">
          {WEB_COPY[locale].brand} · {locale === 'hi' ? 'गंतव्य निर्देशिका' : 'Editorial Catalog'}
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#1C1917]">
          {copy.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#57534E]">{copy.subtitle}</p>
      </div>

      <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-[#F3EFE7]" />}>
        <DestinationsDirectoryClient
          locale={locale}
          initialItems={initialItems}
          initialPagination={initialPagination}
          states={states}
          categories={categories}
          regions={regions}
          initialFilters={{ q, stateCode, category, region, season, page }}
        />
      </Suspense>
    </Container>
  );
}
