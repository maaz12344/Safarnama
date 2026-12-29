import { ApiReadinessPanel } from '@/components/status/ApiReadinessPanel';
import { Container } from '@/components/ui/Container';
import { resolveLocale } from '@/lib/i18n';

interface StatusPageProps {
  params: Promise<{ locale: string }>;
}

export default async function StatusPage({ params }: StatusPageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);

  return (
    <Container className="py-12 space-y-6">
      <h1 className="font-display text-4xl font-semibold text-[#1C1917]">
        {locale === 'hi' ? 'प्लेटफ़ॉर्म एवं डेटाबेस स्थिति' : 'Platform & Database Diagnostics'}
      </h1>
      <ApiReadinessPanel locale={locale} />
    </Container>
  );
}
