import type { StateSummaryDto } from '@safarnama/shared-types';
import type { Metadata } from 'next';
import { StatesExplorerClient } from '@/components/editorial/StatesExplorerClient';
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
  const copy = WEB_COPY[locale].statesPage;
  return {
    title: `${copy.title} | ${WEB_COPY[locale].brand}`,
    description: copy.subtitle,
  };
}

export default async function StatesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const copy = WEB_COPY[locale].statesPage;

  const api = createServerApiClient();
  const res = await api.getStates({ limit: 50 }).catch(() => null);
  const states: StateSummaryDto[] = res && res.success ? res.data.items : [];

  return (
    <Container className="py-12">
      <div className="max-w-3xl pb-8">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#9A3412]">
          {WEB_COPY[locale].brand} · {locale === 'hi' ? 'प्रशासनिक एटलस' : 'Federal Coverage'}
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#1C1917]">
          {copy.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#57534E]">{copy.subtitle}</p>
      </div>

      <StatesExplorerClient locale={locale} states={states} />
    </Container>
  );
}
