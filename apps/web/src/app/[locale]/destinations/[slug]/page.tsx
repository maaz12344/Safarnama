import { formatInr, type DestinationSummaryDto } from '@safarnama/shared-types';
import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  Calendar,
  Compass,
  Info,
  MapPin,
  Route,
  ShieldAlert,
  Train,
  Utensils,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DestinationCard } from '@/components/editorial/DestinationCard';
import { DestinationShareButton } from '@/components/editorial/DestinationShareButton';
import { SafeEditorialImage } from '@/components/editorial/SafeEditorialImage';
import { Container } from '@/components/ui/Container';
import { createServerApiClient } from '@/lib/api';
import { resolveLocale, WEB_COPY } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const MONTH_NAMES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES_HI = ['जन', 'फ़र', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अग', 'सितं', 'अक्टू', 'नवं', 'दिसं'];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const api = createServerApiClient();

  try {
    const res = await api.getDestinationBySlug(slug, locale);
    if (!res.success) {
      return { title: `Destination | ${WEB_COPY[locale].brand}` };
    }
    const d = res.data;
    return {
      title: d.seo.title || `${d.name} | ${WEB_COPY[locale].brand}`,
      description: d.seo.description || d.tagline,
      alternates: {
        languages: {
          en: `/en/destinations/${d.slug}`,
          hi: `/hi/destinations/${d.slug}`,
        },
      },
      openGraph: {
        title: d.seo.title || d.name,
        description: d.tagline,
        images: d.heroImageUrl ? [{ url: d.heroImageUrl, alt: d.heroAltText || d.name }] : [],
      },
    };
  } catch {
    return { title: `Destination | ${WEB_COPY[locale].brand}` };
  }
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const copy = WEB_COPY[locale].destinationDetail;

  const api = createServerApiClient();
  let detailRes;
  try {
    detailRes = await api.getDestinationBySlug(slug, locale);
  } catch {
    notFound();
  }

  if (!detailRes || !detailRes.success) {
    notFound();
  }

  const dest = detailRes.data;

  const nearbyRes = await api
    .getNearbyDestinations({
      lat: dest.coordinates.lat,
      lng: dest.coordinates.lng,
      radiusKm: 1500,
      limit: 3,
      locale,
      excludeSlug: dest.slug,
    })
    .catch(() => null);
  const nearby: DestinationSummaryDto[] =
    nearbyRes && nearbyRes.success ? nearbyRes.data : [];

  const monthNames = locale === 'hi' ? MONTH_NAMES_HI : MONTH_NAMES_EN;
  const stateLabel = locale === 'hi' ? dest.stateNameHi : dest.stateNameEn;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: dest.name,
    description: dest.overview,
    url: `/${locale}/destinations/${dest.slug}`,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: dest.coordinates.lat,
      longitude: dest.coordinates.lng,
    },
    containedInPlace: {
      '@type': 'AdministrativeArea',
      name: stateLabel,
    },
  };

  return (
    <article className="pb-16">
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      {/* Top Breadcrumb + Hero Monograph Header */}
      <div className="border-b border-[#E4DDD0] bg-[#F3EFE7]">
        <Container className="py-10 lg:py-14">
          <Link
            href={`/${locale}/destinations`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#9A3412]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {WEB_COPY[locale].nav.destinations}
          </Link>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#9A3412]">
                {stateLabel} · {dest.regionNameEn || dest.stateCode} · {dest.primaryCategorySlug}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] text-[#1C1917]">
                {dest.name}
              </h1>

              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#57534E]">
                {dest.tagline}
              </p>

              {dest.translationFallback ? (
                <p className="rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2.5 text-xs text-[#57534E]">
                  {copy.translationFallbackNotice}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={`/${locale}/planner?dest=${dest.slug}`}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#9A3412] px-5 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#7C2D12] transition-colors whitespace-nowrap"
                >
                  <Route className="h-3.5 w-3.5" />
                  {copy.addToPlanner}
                </Link>

                <Link
                  href={`/${locale}/map?dest=${dest.slug}`}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#E4DDD0] transition-colors whitespace-nowrap"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#1E3A8A]" />
                  {copy.viewOnMap}
                </Link>

                <DestinationShareButton label={copy.shareLink} copiedLabel={copy.copiedLink} />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-lg border border-[#D6CEBE] bg-[#FBF9F5]">
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeEditorialImage
                    src={dest.heroImageUrl}
                    alt={dest.heroAltText || dest.name}
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Geographical & Logistics Quick Ledger */}
      <Container>
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-5 border border-[#E4DDD0] rounded-lg bg-[#FBF9F5]">
          <div className="p-4 border-b lg:border-b-0 lg:border-r border-[#E4DDD0]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
              {copy.durationLabel}
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-[#1C1917]">
              {dest.suggestedDaysMin}–{dest.suggestedDaysMax} {locale === 'hi' ? 'दिन' : 'Days'}
            </p>
          </div>
          <div className="p-4 border-b lg:border-b-0 lg:border-r border-[#E4DDD0]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
              {copy.coordinatesLabel}
            </p>
            <p className="mt-1 font-mono text-xs tabular-nums text-[#1C1917]">
              {dest.coordinates.lat.toFixed(4)}° N, {dest.coordinates.lng.toFixed(4)}° E
            </p>
          </div>
          <div className="p-4 border-b lg:border-b-0 lg:border-r border-[#E4DDD0]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
              {copy.elevationLabel}
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-[#1C1917]">
              {dest.elevationMeters !== null ? `${dest.elevationMeters} m` : '—'}
            </p>
          </div>
          <div className="p-4 border-b lg:border-b-0 lg:border-r border-[#E4DDD0]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
              {copy.railLabel}
            </p>
            <p className="mt-1 text-xs font-medium text-[#1C1917]">
              {dest.nearestRailwayStation || '—'}
            </p>
          </div>
          <div className="p-4 col-span-2 lg:col-span-1">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
              {copy.airportLabel}
            </p>
            <p className="mt-1 text-xs font-medium text-[#1C1917]">
              {dest.nearestAirport || '—'}
            </p>
          </div>
        </div>

        {/* Main 2-column Monograph Layout */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Narrative Column */}
          <div className="lg:col-span-8 space-y-12">
            <section aria-labelledby="overview-heading" className="space-y-4">
              <h2 id="overview-heading" className="font-display text-3xl font-semibold text-[#1C1917]">
                {copy.overviewTitle}
              </h2>
              <p className="text-base leading-relaxed text-[#1C1917] first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#9A3412]">
                {dest.overview}
              </p>
            </section>

            {dest.historySummary ? (
              <section aria-labelledby="history-heading" className="pt-8 border-t border-[#E4DDD0] space-y-3">
                <h2 id="history-heading" className="font-display text-3xl font-semibold text-[#1C1917]">
                  {copy.historyTitle}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#57534E]">
                  {dest.historySummary}
                </p>
              </section>
            ) : null}

            {/* Major Attractions */}
            <section aria-labelledby="attractions-heading" className="pt-8 border-t border-[#E4DDD0] space-y-5">
              <h2 id="attractions-heading" className="font-display text-3xl font-semibold text-[#1C1917]">
                {copy.attractionsTitle}
              </h2>

              <div className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-4 flex items-start gap-3 text-xs text-[#57534E]">
                <Info className="h-4 w-4 text-[#9A3412] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p>{copy.unverifiedFeeNotice}</p>
                  <p>{copy.unverifiedHoursNotice}</p>
                </div>
              </div>

              <div className="space-y-4">
                {dest.attractions.map((attr) => (
                  <div
                    key={attr.slug}
                    className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-5"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#57534E]">
                      {attr.attractionKind.replace(/_/g, ' ')}
                      {attr.suggestedDurationMinutes
                        ? ` · ~${attr.suggestedDurationMinutes} min`
                        : ''}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#1C1917]">
                      {attr.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{attr.summary}</p>
                    <p className="mt-3 font-mono text-[11px] text-[#57534E]">
                      {attr.coordinates.lat.toFixed(4)}° N, {attr.coordinates.lng.toFixed(4)}° E ·{' '}
                      {attr.entryFeeVerified && attr.entryFeeIndianInr !== null
                        ? `${formatInr(attr.entryFeeIndianInr, locale)}`
                        : locale === 'hi'
                          ? 'प्रवेश शुल्क आधिकारिक पोर्टल पर सत्यापित करें'
                          : 'Entry fee: Verify on official portal'}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Cultural Experiences */}
            {dest.experiences.length > 0 ? (
              <section aria-labelledby="experiences-heading" className="pt-8 border-t border-[#E4DDD0] space-y-4">
                <h2 id="experiences-heading" className="font-display text-3xl font-semibold text-[#1C1917]">
                  {copy.experiencesTitle}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dest.experiences.map((exp) => (
                    <div
                      key={exp.slug}
                      className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-5 space-y-2"
                    >
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#9A3412]">
                        {exp.experienceKind.replace(/_/g, ' ')}
                        {exp.durationMinutes ? ` · ${exp.durationMinutes} min` : ''}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#1C1917]">
                        {exp.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#57534E]">{exp.description}</p>
                      {exp.safetyGuidance ? (
                        <p className="pt-1 text-[11px] text-[#1C1917] font-medium">
                          {exp.safetyGuidance}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Food & Festivals */}
            <div className="pt-8 border-t border-[#E4DDD0] grid grid-cols-1 md:grid-cols-2 gap-6">
              {dest.cuisines.length > 0 ? (
                <section aria-labelledby="food-heading" className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Utensils className="h-4 w-4 text-[#9A3412]" />
                    <h2 id="food-heading" className="font-display text-2xl font-semibold text-[#1C1917]">
                      {copy.foodTitle}
                    </h2>
                  </div>
                  {dest.cuisines.map((c) => (
                    <div key={c.slug} className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-4 space-y-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                        {c.courseType} · {c.dietaryClassification}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#1C1917]">{c.dishName}</h3>
                      <p className="text-xs leading-relaxed text-[#57534E]">{c.description}</p>
                      {c.whereCommonlyFound ? (
                        <p className="text-[11px] text-[#1C1917]">{c.whereCommonlyFound}</p>
                      ) : null}
                    </div>
                  ))}
                </section>
              ) : null}

              {dest.festivals.length > 0 ? (
                <section aria-labelledby="festivals-heading" className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#1E3A8A]" />
                    <h2 id="festivals-heading" className="font-display text-2xl font-semibold text-[#1C1917]">
                      {copy.festivalsTitle}
                    </h2>
                  </div>
                  {dest.festivals.map((f) => (
                    <div key={f.slug} className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-4 space-y-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                        {f.typicalMonths.map((m) => monthNames[m - 1] ?? m).join(' / ')}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#1C1917]">{f.name}</h3>
                      <p className="text-xs leading-relaxed text-[#57534E]">{f.significance}</p>
                      {f.visitorEtiquette ? (
                        <p className="text-[11px] text-[#1C1917]">{f.visitorEtiquette}</p>
                      ) : null}
                    </div>
                  ))}
                </section>
              ) : null}
            </div>
          </div>

          {/* Right Reference Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Travel Info / Etiquette / Safety */}
            <section className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Train className="h-4 w-4 text-[#9A3412]" />
                <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                  {copy.travelInfoTitle}
                </h2>
              </div>

              {dest.gettingThere ? (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    {locale === 'hi' ? 'कैसे पहुँचें' : 'Getting There'}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1C1917]">{dest.gettingThere}</p>
                </div>
              ) : null}

              {dest.localEtiquette ? (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    {locale === 'hi' ? 'स्थानीय शिष्टाचार' : 'Local Etiquette'}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1C1917]">{dest.localEtiquette}</p>
                </div>
              ) : null}

              {dest.accessibilityInfo ? (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    {locale === 'hi' ? 'सुगम्यता' : 'Accessibility Notes'}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1C1917]">
                    {dest.accessibilityInfo}
                  </p>
                </div>
              ) : null}

              {dest.safetyNote ? (
                <div className="rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-3 text-xs text-[#1C1917]">
                  <div className="flex items-center gap-1.5 font-semibold text-[#9A3412]">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>{locale === 'hi' ? 'यात्रा सावधानी' : 'Visitor Safety'}</span>
                  </div>
                  <p className="mt-1 text-[#57534E] leading-relaxed">{dest.safetyNote}</p>
                </div>
              ) : null}
            </section>

            {/* Seasonal Windows */}
            {dest.seasonalWindows.length > 0 ? (
              <section className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-6 space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                  {copy.seasonalTitle}
                </h2>
                <div className="space-y-3">
                  {dest.seasonalWindows.map((win, idx) => (
                    <div
                      key={idx}
                      className="border-b border-[#E4DDD0] last:border-b-0 pb-3 last:pb-0 text-xs"
                    >
                      <p className="font-mono uppercase tracking-wider text-[#9A3412]">
                        {monthNames[win.month_start - 1]} – {monthNames[win.month_end - 1]} ·{' '}
                        {win.suitability.replace(/_/g, ' ')}
                      </p>
                      <p className="mt-1 text-[#57534E] leading-relaxed">
                        {locale === 'hi' ? win.summary_hi : win.summary_en}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Indicative Daily INR Benchmarks */}
            {dest.dailyBudgetBenchmarksInr ? (
              <section className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-6 space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                  {copy.budgetTitle}
                </h2>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-[#E4DDD0]">
                    <span className="text-[#57534E]">{locale === 'hi' ? 'किफ़ायती' : 'Budget'}</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1C1917]">
                      {formatInr(dest.dailyBudgetBenchmarksInr.budget, locale)} / day
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#E4DDD0]">
                    <span className="text-[#57534E]">{locale === 'hi' ? 'मध्यम' : 'Mid-range'}</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1C1917]">
                      {formatInr(dest.dailyBudgetBenchmarksInr.midrange, locale)} / day
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#E4DDD0]">
                    <span className="text-[#57534E]">{locale === 'hi' ? 'आरामदायक' : 'Comfort'}</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1C1917]">
                      {formatInr(dest.dailyBudgetBenchmarksInr.comfort, locale)} / day
                    </span>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-[#57534E]">
                  {dest.dailyBudgetBenchmarksInr.note}
                </p>
              </section>
            ) : null}

            {/* Virtual 3D & AR Explorer Links */}
            <section
              id="virtual-preview"
              className="rounded-lg border border-[#D6CEBE] bg-[#F3EFE7] p-6 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#1E3A8A]">
                <Box className="h-4 w-4" />
                <span>
                  {dest.hasVirtual3D
                    ? locale === 'hi'
                      ? '360° एवं 3D उपलब्ध'
                      : '360° & 3D Study Live'
                    : locale === 'hi'
                      ? 'विरासत संग्रह'
                      : 'Heritage Studio'}
                </span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                {copy.virtualTitle}
              </h2>
              <p className="text-xs leading-relaxed text-[#57534E]">{copy.virtualDesc}</p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  href={`/${locale}/virtual?scene=${encodeURIComponent(dest.slug)}`}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#172554] transition-colors"
                >
                  <Compass className="h-3.5 w-3.5" />
                  {locale === 'hi' ? '360° एवं 3D देखें' : 'Open 360° / 3D'}
                </Link>
                <Link
                  href={`/${locale}/ar?model=${encodeURIComponent(dest.slug)}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3.5 py-2 text-xs font-semibold text-[#9A3412] hover:bg-[#E4DDD0] transition-colors"
                >
                  <Box className="h-3.5 w-3.5" />
                  {locale === 'hi' ? 'AR पुनर्निर्माण' : 'Heritage AR'}
                </Link>
              </div>
            </section>

            {/* Related Circuits & Editorial Attribution */}
            {dest.relatedDestinations.length > 0 ? (
              <section className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-6 space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                  {copy.relatedTitle}
                </h2>
                <div className="space-y-2">
                  {dest.relatedDestinations.map((rel) => (
                    <Link
                      key={rel.slug}
                      href={`/${locale}/destinations/${rel.slug}`}
                      className="flex items-center justify-between rounded-md border border-[#E4DDD0] px-3 py-2 text-xs hover:bg-[#F3EFE7]"
                    >
                      <span className="font-semibold text-[#1C1917]">{rel.name}</span>
                      <span className="font-mono text-[#57534E] flex items-center gap-1">
                        {rel.approx_distance_km ? `~${rel.approx_distance_km} km` : ''}
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#9A3412]" />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-6 space-y-2.5 text-xs text-[#57534E]">
              <div className="flex items-center gap-1.5 font-semibold text-[#1C1917]">
                <Compass className="h-3.5 w-3.5 text-[#9A3412]" />
                <span>{copy.sourcesTitle}</span>
              </div>
              {dest.media.map((m, i) => (
                <p key={i}>
                  Media: {m.creator_attribution} · {m.license_code}
                </p>
              ))}
              {dest.sources.map((s, i) => (
                <p key={i}>
                  {s.title} — {s.publisher} ({s.reliability_tier})
                </p>
              ))}
            </section>
          </aside>
        </div>

        {/* Nearby Destinations Section */}
        {nearby.length > 0 ? (
          <section className="mt-16 pt-12 border-t border-[#E4DDD0]">
            <h2 className="font-display text-3xl font-semibold text-[#1C1917]">{copy.nearbyTitle}</h2>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {nearby.map((item) => (
                <DestinationCard key={item.slug} destination={item} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </article>
  );
}
