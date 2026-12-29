import type { Locale, VirtualSceneDto } from '@safarnama/shared-types';
import type { Metadata } from 'next';
import { VirtualExplorerWorkspace } from '@/components/immersive/VirtualExplorerWorkspace';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/StateFeedback';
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
  const copy = WEB_COPY[locale];

  return {
    title: `${copy.virtualPage.title} | ${copy.brand}`,
    description: copy.virtualPage.subtitle,
    alternates: {
      languages: {
        en: '/en/virtual',
        hi: '/hi/virtual',
      },
    },
  };
}

async function fetchScenes(): Promise<VirtualSceneDto[]> {
  try {
    const api = createServerApiClient();
    const res = await api.getVirtualScenes();
    return res.success ? res.data : [];
  } catch {
    return [];
  }
}

export default async function VirtualExplorerPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ scene?: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = resolveLocale(raw);
  const sp = await searchParams;
  const scenes = await fetchScenes();

  return (
    <Container className="py-10 lg:py-12">
      {scenes.length > 0 ? (
        <VirtualExplorerWorkspace
          locale={locale}
          scenes={scenes}
          initialSceneDestSlug={sp.scene}
        />
      ) : (
        <EmptyState
          title={WEB_COPY[locale].states.emptyTitle}
          body={WEB_COPY[locale].states.emptyBody}
        />
      )}
    </Container>
  );
}
