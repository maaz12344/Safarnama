import type { ArReconstructionDto, Locale } from '@safarnama/shared-types';
import type { Metadata } from 'next';
import { ArHeritageWorkspace } from '@/components/immersive/ArHeritageWorkspace';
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
    title: `${copy.arPage.title} | ${copy.brand}`,
    description: copy.arPage.subtitle,
    alternates: {
      languages: {
        en: '/en/ar',
        hi: '/hi/ar',
      },
    },
  };
}

async function fetchArModels(): Promise<ArReconstructionDto[]> {
  try {
    const api = createServerApiClient();
    const res = await api.getArReconstructions();
    return res.success ? res.data : [];
  } catch {
    return [];
  }
}

export default async function ArStudioPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ model?: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = resolveLocale(raw);
  const sp = await searchParams;
  const models = await fetchArModels();

  return (
    <Container className="py-10 lg:py-12">
      {models.length > 0 ? (
        <ArHeritageWorkspace
          locale={locale}
          models={models}
          initialModelDestSlug={sp.model}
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
