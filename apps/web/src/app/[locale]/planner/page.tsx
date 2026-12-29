import type {
  DestinationSummaryDto,
  MapClientConfigDto,
  TripPlanDto,
} from '@safarnama/shared-types';
import type { Metadata } from 'next';
import { TripPlannerWorkspace } from '@/components/planner/TripPlannerWorkspace';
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
  const copy = WEB_COPY[locale].plannerPage;
  return {
    title: `${copy.title} | ${WEB_COPY[locale].brand}`,
    description: copy.subtitle,
  };
}

export default async function PlannerPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: rawLocale } = await params;
  const sp = await searchParams;
  const locale = resolveLocale(rawLocale);
  const copy = WEB_COPY[locale].plannerPage;

  const shareSlug = typeof sp.share === 'string' ? sp.share : '';
  const initialPreset = typeof sp.preset === 'string' ? sp.preset : '';
  const initialDestSlug = typeof sp.dest === 'string' ? sp.dest : '';

  const api = createServerApiClient();
  const [mapConfigRes, destRes, sharedRes] = await Promise.allSettled([
    api.getMapConfig(),
    api.getDestinations({ locale, limit: 50 }),
    shareSlug ? api.getSharedTrip(shareSlug) : Promise.resolve(null),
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

  const destinations: DestinationSummaryDto[] =
    destRes.status === 'fulfilled' && destRes.value.success ? destRes.value.data.items : [];

  const initialSharedTrip: TripPlanDto | null =
    sharedRes.status === 'fulfilled' && sharedRes.value && sharedRes.value.success
      ? sharedRes.value.data
      : null;

  return (
    <Container className="py-10">
      <div className="max-w-3xl pb-8">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#9A3412]">
          {WEB_COPY[locale].brand} · {locale === 'hi' ? 'सूचना एवं यात्रा योजना' : 'Planning Only · No Bookings'}
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#1C1917]">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#57534E]">{copy.subtitle}</p>
      </div>

      <TripPlannerWorkspace
        locale={locale}
        mapConfig={mapConfig}
        destinations={destinations}
        initialSharedTrip={initialSharedTrip}
        initialPreset={initialPreset}
        initialDestSlug={initialDestSlug}
      />
    </Container>
  );
}
