import { Card } from '@/components/ui/Card';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/StateFeedback';
import { resolveLocale, WEB_COPY } from '@/lib/i18n';

interface DesignSystemPageProps {
  params: Promise<{ locale: string }>;
}

const SWATCHES = [
  { name: 'Archival Paper', hex: '#FBF9F5', bgClass: 'bg-[#FBF9F5]', role: '60% Primary Canvas' },
  {
    name: 'Warm Limestone',
    hex: '#F3EFE7',
    bgClass: 'bg-[#F3EFE7]',
    role: '30% Structural Surface',
  },
  {
    name: 'Antique Charcoal',
    hex: '#1C1917',
    bgClass: 'bg-[#1C1917]',
    role: 'Primary Ink (WCAG AAA)',
  },
  {
    name: 'Curatorial Terracotta',
    hex: '#9A3412',
    bgClass: 'bg-[#9A3412]',
    role: '10% Primary Action Accent',
  },
  {
    name: 'Deep Lapis',
    hex: '#1E3A8A',
    bgClass: 'bg-[#1E3A8A]',
    role: 'Geospatial & 3D Study Accent',
  },
];

export default async function DesignSystemPage({ params }: DesignSystemPageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const copy = WEB_COPY[locale];

  return (
    <Container className="py-12 space-y-10">
      <header className="max-w-2xl space-y-3">
        <h1 className="font-display text-4xl font-semibold text-[#1C1917]">
          {locale === 'hi' ? 'डिज़ाइन प्रणाली एवं टोकन' : 'Design System & Tokens'}
        </h1>
        <p className="text-sm leading-relaxed text-[#57534E]">
          {locale === 'hi'
            ? 'अभिलेखीय संपादकीय रंग प्रणाली, देवनागरी-सक्षम टाइपोग्राफी और मानक स्थिति पैटर्न।'
            : 'Archival editorial color tokens, bilingual Devanagari typography, and standardized UI state patterns.'}
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {SWATCHES.map((swatch) => (
          <Card key={swatch.hex} className="p-4 space-y-3">
            <div className={`h-16 w-full rounded border border-[#D6CEBE] ${swatch.bgClass}`} />
            <div>
              <p className="text-sm font-semibold text-[#1C1917]">{swatch.name}</p>
              <p className="font-mono text-xs text-[#57534E]">{swatch.hex}</p>
              <p className="text-xs text-[#57534E] mt-1">{swatch.role}</p>
            </div>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
          {locale === 'hi' ? 'खाली अवस्था उदाहरण' : 'Reusable Empty State Pattern'}
        </h2>
        <EmptyState title={copy.states.emptyTitle} body={copy.states.emptyBody} />
      </section>
    </Container>
  );
}
