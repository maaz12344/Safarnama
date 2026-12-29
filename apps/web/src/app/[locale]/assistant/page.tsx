import type { Metadata } from 'next';
import { AssistantWorkspace } from '@/components/assistant/AssistantWorkspace';
import { Container } from '@/components/ui/Container';
import { resolveLocale, WEB_COPY } from '@/lib/i18n';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);
  const copy = WEB_COPY[locale];

  return {
    title: `${copy.assistantPage.title} | ${copy.brand}`,
    description: copy.assistantPage.subtitle,
    alternates: {
      languages: {
        en: '/en/assistant',
        hi: '/hi/assistant',
      },
    },
  };
}

export default async function AssistantPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = resolveLocale(raw);

  return (
    <Container className="py-10 lg:py-12">
      <AssistantWorkspace locale={locale} />
    </Container>
  );
}
