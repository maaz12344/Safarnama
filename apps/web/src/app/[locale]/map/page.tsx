import type {
  AttractionSummaryDto,
  DestinationSummaryDto,
  MapClientConfigDto,
  StateSummaryDto,
  TourismCategoryDto,
} from '@safarnama/shared-types';
import type { Metadata } from 'next';
import { MapDiscoveryWorkspace } from '@/components/map/MapDiscoveryWorkspace';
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
  const copy = WEB_COPY[locale].mapPage;
  return {
    title: `${copy.title} | ${WEB_COPY[locale].brand}`,
    description: copy.subtitle,
  };
}

export default async function MapPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: rawLocale } = await params;
  const sp = await searchParams;
  const locale = resolveLocale(rawLocale);
  const copy = WEB_COPY[locale].mapPage;

  const initialStateCode = typeof sp.stateCode === 'string' ? sp.stateCode.toUpperCase() : '';
  const initialDestSlug = typeof sp.dest === 'string' ? sp.dest : '';

  const api = createServerApiClient();
  const [mapConfigRes, destRes, attrRes, statesRes, catRes] = await Promise.allSettled([
    api.getMapConfig(),
    api.getDestinations({
      locale,
      ...(initialStateCode ? { stateCode: initialStateCode } : {}),
      limit: 50,
    }),
    api.getAttractions({ locale, limit: 50 }),
    api.getStates({ limit: 50 }),
    api.getCategories(),
  ]);

  const mapConfig: MapClientConfigDto =
    mapConfigRes.status === 'fulfilled' && mapConfigRes.value.success
      ? mapConfigRes.value.data
      : {
          provider: 'maplibre-osm',
          styleUrl: '',
          useEmbeddedVectorBasemap: true,
          attributionText: '© Safarnama Cartography',
          defaultCenter: { lat: 22.3511, lng: 78.6677 },
          defaultZoom: 4.3,
          tilePolicyNote: 'Embedded archival vector basemap active.',
        };

  const initialDestinations: DestinationSummaryDto[] =
    destRes.status === 'fulfilled' && destRes.value.success ? destRes.value.data.items : [];
  const initialAttractions: AttractionSummaryDto[] =
    attrRes.status === 'fulfilled' && attrRes.value.success ? attrRes.value.data.items : [];
  const states: StateSummaryDto[] =
    statesRes.status === 'fulfilled' && statesRes.value.success ? statesRes.value.data.items : [];
  const categories: TourismCategoryDto[] =
    catRes.status === 'fulfilled' && catRes.value.success ? catRes.value.data : [];

  return (
    <Container className="py-10">
      <div className="max-w-3xl pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#9A3412]">
          {WEB_COPY[locale].brand} · MapLibre GL JS & PostGIS
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#1C1917]">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#57534E]">{copy.subtitle}</p>
      </div>

      <MapDiscoveryWorkspace
        locale={locale}
        mapConfig={mapConfig}
        initialDestinations={initialDestinations}
        initialAttractions={initialAttractions}
        states={states}
        categories={categories}
        initialStateCode={initialStateCode}
        initialDestSlug={initialDestSlug}
      />
    </Container>
  );
}
