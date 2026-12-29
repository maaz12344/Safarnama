import type {
  DestinationSummaryDto,
  Locale,
  StateSummaryDto,
  TourismCategoryDto,
} from '@safarnama/shared-types';
import { ArrowUpRight, Box, Compass, Route, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { DestinationCard } from '@/components/editorial/DestinationCard';
import { HeroSearchAutocomplete } from '@/components/editorial/HeroSearchAutocomplete';
import { SafeEditorialImage } from '@/components/editorial/SafeEditorialImage';
import { VisualDiscoveryAtlas } from '@/components/editorial/VisualDiscoveryAtlas';
import { Container } from '@/components/ui/Container';
import { createServerApiClient } from '@/lib/api';
import { resolveLocale, WEB_COPY } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

interface CuratedJourneyPreset {
  id: string;
  titleEn: string;
  titleHi: string;
  daysLabelEn: string;
  daysLabelHi: string;
  routeEn: string;
  routeHi: string;
  summaryEn: string;
  summaryHi: string;
  presetSlug: string;
}

const CURATED_JOURNEYS: readonly CuratedJourneyPreset[] = [
  {
    id: 'royal-ganga',
    titleEn: 'Royal Rajasthan & Sacred Ganga Arc',
    titleHi: 'राजसी राजस्थान एवं पवित्र गंगा परिपथ',
    daysLabelEn: '5 Days · Heritage & Spiritual',
    daysLabelHi: '5 दिन · धरोहर एवं आध्यात्मिक',
    routeEn: 'New Delhi → Jaipur → Varanasi',
    routeHi: 'नई दिल्ली → जयपुर → वाराणसी',
    summaryEn:
      'Pair Kachwaha-era Jaipur astronomical observatories and crafts with Varanasi riverfront ghats and Sarnath.',
    summaryHi:
      'जयपुर की खगोलीय वेधशाला व शिल्प परंपरा को वाराणसी के घाटों और सारनाथ की धरोहर से जोड़ें।',
    presetSlug: 'royal-ganga',
  },
  {
    id: 'deccan-backwaters',
    titleEn: 'Deccan Boulders to Malabar Backwaters',
    titleHi: 'दक्कन प्रस्तर धरोहर से मालाबार बैकवाटर्स',
    daysLabelEn: '6 Days · Heritage & Eco-Tourism',
    daysLabelHi: '6 दिन · धरोहर एवं इको-पर्यटन',
    routeEn: 'Bengaluru → Hampi → Alappuzha Backwaters',
    routeHi: 'बेंगलुरु → हम्पी → अलप्पुझा बैकवाटर्स',
    summaryEn:
      'Contrast Vijayanagara granite temple architecture with Kuttanad canals, public ferries, and coastal cuisine.',
    summaryHi:
      'विजयनगर की ग्रेनाइट वास्तुकला के साथ कुट्टनाड की शांत नहरों और केरल भोजन का अनुभव करें।',
    presetSlug: 'deccan-backwaters',
  },
  {
    id: 'eastern-monsoon-sun',
    titleEn: 'Kalinga Coast & Khasi Living Bridges',
    titleHi: 'कलिंग तट एवं खासी जीवित जड़ पुल',
    daysLabelEn: '5 Days · Hidden Gems & Crafts',
    daysLabelHi: '5 दिन · अनछुए रत्न एवं शिल्प',
    routeEn: 'Kolkata → Konark → Cherrapunji (Sohra)',
    routeHi: 'कोलकाता → कोणार्क → चेरापूंजी (सोहरा)',
    summaryEn:
      'Discover 13th-century Odisha sandstone temple sculpture and Meghalaya’s community-woven Ficus bridges.',
    summaryHi:
      '13वीं शताब्दी के ओडिशा सूर्य मंदिर और मेघालय के जीवित रबर-अंजीर पुलों की यात्रा।',
    presetSlug: 'eastern-gems',
  },
];

async function fetchHomeData(locale: Locale) {
  const api = createServerApiClient();
  const [destRes, statesRes, catRes, regionRes] = await Promise.allSettled([
    api.getDestinations({ locale, limit: 20 }),
    api.getStates({ limit: 50 }),
    api.getCategories(),
    fetch(`${(process.env.INTERNAL_API_URL || 'http://127.0.0.1:4000').replace(/\/$/, '')}/api/v1/regions`, {
      cache: 'no-store',
    }).then((r) => r.json()),
  ]);

  const destinations: DestinationSummaryDto[] =
    destRes.status === 'fulfilled' && destRes.value.success ? destRes.value.data.items : [];
  const states: StateSummaryDto[] =
    statesRes.status === 'fulfilled' && statesRes.value.success ? statesRes.value.data.items : [];
  const categories: TourismCategoryDto[] =
    catRes.status === 'fulfilled' && catRes.value.success ? catRes.value.data : [];
  const regions: Array<{ slug: string; nameEn: string; nameHi: string }> =
    regionRes.status === 'fulfilled' && regionRes.value?.success ? regionRes.value.data : [];

  return { destinations, states, categories, regions };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const copy = WEB_COPY[locale];

  const { destinations, states, categories, regions } = await fetchHomeData(locale);

  const hiddenGems = destinations.filter((d) => d.isHiddenGem);
  const virtualReady = destinations.filter((d) => d.hasVirtual3D);
  const thematicSpotlights = destinations.slice(0, 4);

  return (
    <Container>
      {/* 1. Cinematic Destination Hero */}
      <section className="py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#9A3412]">
              {copy.hero.kicker}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.06] tracking-tight text-[#1C1917]">
              {copy.hero.title}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#57534E]">
              {copy.hero.subtitle}
            </p>

            <HeroSearchAutocomplete
              locale={locale}
              initialDestinations={destinations}
              states={states}
            />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/${locale}/destinations`}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#9A3412] px-5 py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors whitespace-nowrap"
              >
                {copy.hero.primaryCta}
              </Link>
              <Link
                href={`/${locale}/planner`}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[#D6CEBE] bg-[#F3EFE7] px-5 py-2.5 text-xs font-semibold text-[#1C1917] hover:bg-[#E4DDD0] transition-colors whitespace-nowrap"
              >
                {copy.hero.secondaryCta}
              </Link>
              <Link
                href={`/${locale}/assistant`}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#F3EFE7] transition-colors whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {copy.nav.assistant}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-lg border border-[#E4DDD0] bg-[#F3EFE7]">
              <Link href={`/${locale}/destinations/hampi`} className="block aspect-[4/3] overflow-hidden">
                <SafeEditorialImage
                  src="/images/hero_hampi_heritage_1798546108101.jpg"
                  alt={copy.hero.featuredCaption}
                  priority
                />
              </Link>
              <figcaption className="flex items-center justify-between gap-3 border-t border-[#E4DDD0] px-4 py-3 text-xs text-[#57534E]">
                <span>{copy.hero.featuredCaption}</span>
                <Link
                  href={`/${locale}/destinations/hampi`}
                  className="font-semibold text-[#9A3412] whitespace-nowrap hover:underline"
                >
                  {locale === 'hi' ? 'देखें' : 'Explore'}
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 2. 4-Column Coverage Strip */}
      <section
        aria-label="Platform coverage"
        className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E4DDD0] bg-[#F3EFE7] rounded-lg"
      >
        {copy.coverageStrip.map((metric, idx) => (
          <div
            key={metric.label}
            className={`p-5 ${
              idx < copy.coverageStrip.length - 1 ? 'border-b lg:border-b-0 lg:border-r border-[#E4DDD0]' : ''
            }`}
          >
            <p className="font-display text-3xl font-semibold tabular-nums text-[#1C1917]">
              {metric.value}
            </p>
            <p className="mt-1 text-xs font-medium text-[#57534E]">{metric.label}</p>
          </div>
        ))}
      </section>

      {/* 3. Dynamic Visual Discovery Atlas (Region, Category, Season) */}
      <VisualDiscoveryAtlas
        locale={locale}
        initialDestinations={destinations}
        categories={categories}
        regions={regions}
      />

      {/* 4. Hidden Gems & Living Traditions */}
      {hiddenGems.length > 0 ? (
        <section className="py-14 border-t border-[#E4DDD0]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#9A3412]">
                {locale === 'hi' ? 'विशेष चयन' : 'Curated Spotlight'}
              </p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                {copy.homeSections.hiddenGemsTitle}
              </h2>
              <p className="mt-2 text-sm text-[#57534E]">{copy.homeSections.hiddenGemsSubtitle}</p>
            </div>
            <Link
              href={`/${locale}/states`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A3412] hover:underline whitespace-nowrap"
            >
              {locale === 'hi' ? 'सभी 36 राज्य व केंद्र शासित देखें' : 'Browse all 36 States & UTs'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {hiddenGems.map((dest) => (
              <DestinationCard
                key={dest.slug}
                destination={dest}
                locale={locale}
                surface="limestone"
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* 5. Cultural, Heritage, Wildlife & Spiritual Discovery + Culinary Feature */}
      <section className="py-14 border-t border-[#E4DDD0]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 rounded-lg overflow-hidden border border-[#E4DDD0] bg-[#F3EFE7]">
            <div className="aspect-[4/3] overflow-hidden border-b border-[#E4DDD0]">
              <SafeEditorialImage
                src="/images/story_indian_thali_1798548756813.jpg"
                alt={copy.homeSections.culinaryTitle}
              />
            </div>
            <div className="p-6 space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#9A3412]">
                {copy.homeSections.culinaryKicker}
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                {copy.homeSections.culinaryTitle}
              </h3>
              <p className="text-sm leading-relaxed text-[#57534E]">
                {copy.homeSections.culinaryBody}
              </p>
              <Link
                href={`/${locale}/destinations?category=culinary`}
                className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#9A3412] hover:underline"
              >
                {locale === 'hi' ? 'पाक-कला गंतव्य देखें' : 'Explore Culinary Dossiers'}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                {copy.homeSections.themesTitle}
              </h2>
              <p className="mt-2 text-sm text-[#57534E]">{copy.homeSections.themesSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {thematicSpotlights.map((dest) => (
                <Link
                  key={dest.slug}
                  href={`/${locale}/destinations/${dest.slug}`}
                  className="group rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-5 hover:border-[#9A3412]/50 transition-colors"
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#57534E]">
                    {dest.primaryCategorySlug} ·{' '}
                    {locale === 'hi' ? dest.stateNameHi : dest.stateNameEn}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#1C1917] group-hover:text-[#9A3412]">
                    {dest.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">{dest.tagline}</p>
                </Link>
              ))}
            </div>

            <div className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-4 text-xs leading-relaxed text-[#57534E]">
              {copy.homeSections.editorialPipelineNote}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Curated Travel Journeys */}
      <section className="py-14 border-t border-[#E4DDD0]">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#1E3A8A]">
            {locale === 'hi' ? 'यात्रा परिपथ' : 'Tested Multi-Region Circuits'}
          </p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
            {copy.homeSections.journeysTitle}
          </h2>
          <p className="mt-2 text-sm text-[#57534E]">{copy.homeSections.journeysSubtitle}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CURATED_JOURNEYS.map((journey) => (
            <article
              key={journey.id}
              className="flex flex-col justify-between rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-6"
            >
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#57534E]">
                  <Route className="h-3.5 w-3.5 text-[#9A3412]" />
                  <span>{locale === 'hi' ? journey.daysLabelHi : journey.daysLabelEn}</span>
                </div>
                <h3 className="mt-2.5 font-display text-2xl font-semibold text-[#1C1917]">
                  {locale === 'hi' ? journey.titleHi : journey.titleEn}
                </h3>
                <p className="mt-2 font-mono text-xs text-[#1E3A8A]">
                  {locale === 'hi' ? journey.routeHi : journey.routeEn}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                  {locale === 'hi' ? journey.summaryHi : journey.summaryEn}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E4DDD0]">
                <Link
                  href={`/${locale}/planner?preset=${journey.presetSlug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A3412] hover:text-[#7C2D12]"
                >
                  {copy.homeSections.launchPlanner}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. Immersive 3D / 360° Readiness Previews */}
      <section className="py-14 border-t border-[#E4DDD0]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#1E3A8A]">
              <Box className="h-3.5 w-3.5" />
              <span>{locale === 'hi' ? 'स्थानिक पूर्वावलोकन' : '3D & Spatial Heritage Preview'}</span>
            </div>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              {copy.homeSections.virtualTitle}
            </h2>
            <p className="mt-2 text-sm text-[#57534E]">{copy.homeSections.virtualSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/${locale}/virtual`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] hover:underline whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5" />
              {locale === 'hi' ? 'आभासी अन्वेषक खोलें' : 'Launch 360° & 3D Explorer'}
            </Link>
            <Link
              href={`/${locale}/ar`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A3412] hover:underline whitespace-nowrap"
            >
              <Box className="h-3.5 w-3.5" />
              {locale === 'hi' ? 'विरासत AR स्टूडियो' : 'Heritage AR Studio'}
            </Link>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {virtualReady.map((dest) => (
            <Link
              key={dest.slug}
              href={`/${locale}/virtual?scene=${encodeURIComponent(dest.slug)}`}
              className="group rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-5 hover:border-[#1E3A8A]/50 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-[#1E3A8A]">
                <span className="font-mono uppercase tracking-wider">
                  {locale === 'hi' ? '360° एवं 3D सक्रिय' : '360° & 3D Live'}
                </span>
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#1C1917] group-hover:text-[#1E3A8A]">
                {dest.name}
              </h3>
              <p className="mt-1 text-xs text-[#57534E]">
                {locale === 'hi' ? dest.stateNameHi : dest.stateNameEn}
              </p>
            </Link>
          ))}
        </div>

        <p className="mt-5 text-xs text-[#57534E]">{copy.homeSections.virtualNotice}</p>
      </section>
    </Container>
  );
}
