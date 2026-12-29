import { Card } from '@/components/ui/Card';
import { Container } from '@/components/ui/Container';
import { resolveLocale } from '@/lib/i18n';

interface ArchitecturePageProps {
  params: Promise<{ locale: string }>;
}

export default async function ArchitecturePage({ params }: ArchitecturePageProps) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const isHi = locale === 'hi';

  const modules = [
    {
      name: 'apps/web (Next.js App Router)',
      role: isHi
        ? 'SSR/SEO गंतव्य मार्ग (/en, /hi), अभिलेखीय डिज़ाइन सिस्टम, और क्लाइंट-साइड स्थानीय यात्रा योजना।'
        : 'SSR/SEO locale routes (/en, /hi), archival editorial design system, and local-first trip planner shell.',
    },
    {
      name: 'apps/api (NestJS + Fastify)',
      role: isHi
        ? 'मॉड्यूलर मोनोलिथ REST API (/api/v1), OpenAPI दस्तावेज़, कोरिलेशन ID और Zod सत्यापन।'
        : 'Modular monolith REST API (/api/v1), Swagger/OpenAPI docs, correlation IDs, and strict request validation.',
    },
    {
      name: 'PostgreSQL + PostGIS + Drizzle ORM',
      role: isHi
        ? 'सभी 28 राज्यों और 8 केंद्र शासित प्रदेशों के लिए GEOGRAPHY(Point, 4326) स्कीमा और GIST इंडेक्स।'
        : 'Canonical GEOGRAPHY(Point, 4326) spatial schema, GIST indexes, and transactional SQL migrations.',
    },
    {
      name: 'packages/* (shared-types, validation, api-client)',
      role: isHi
        ? 'फ्रंटएंड और बैकएंड के बीच साझा TypeScript अनुबंध और Zod स्कीमा।'
        : 'Shared TypeScript contracts, Zod schemas, and typed HTTP client across web and API.',
    },
  ];

  return (
    <Container className="py-12 space-y-8">
      <header className="max-w-2xl space-y-3">
        <h1 className="font-display text-4xl font-semibold text-[#1C1917]">
          {isHi ? 'सिस्टम आर्किटेक्चर एवं कार्यक्षेत्र सीमाएं' : 'System Architecture & Domain Boundaries'}
        </h1>
        <p className="text-sm leading-relaxed text-[#57534E]">
          {isHi
            ? 'चरण 1 में मॉड्यूलर मोनोलिथ, प्रदाता एब्स्ट्रैक्शन और शून्य-बुकिंग सीमा स्थापित की गई है।'
            : 'Phase 1 establishes the modular monolith boundary, provider interfaces, and strict non-booking scope.'}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modules.map((mod) => (
          <Card key={mod.name} surface="limestone">
            <h2 className="font-mono text-sm font-semibold text-[#9A3412] mb-2">{mod.name}</h2>
            <p className="text-sm leading-relaxed text-[#1C1917]">{mod.role}</p>
          </Card>
        ))}
      </div>
    </Container>
  );
}
