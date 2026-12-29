import type { DestinationSummaryDto, Locale } from '@safarnama/shared-types';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { SafeEditorialImage } from './SafeEditorialImage';

interface DestinationCardProps {
  destination: DestinationSummaryDto;
  locale: Locale;
  surface?: 'paper' | 'limestone';
}

export function DestinationCard({
  destination,
  locale,
  surface = 'paper',
}: DestinationCardProps) {
  const stateName = locale === 'hi' ? destination.stateNameHi : destination.stateNameEn;
  const daysUnit = locale === 'hi' ? 'दिन' : 'days';
  const readMoreLabel = locale === 'hi' ? 'विवरण पढ़ें' : 'Read Dossier';
  const hiddenGemLabel = locale === 'hi' ? 'अनछुआ रत्न' : 'Hidden Gem';
  const virtualLabel = locale === 'hi' ? '3D पूर्वावलोकन' : '3D Preview';

  const bgClass = surface === 'limestone' ? 'bg-[#F3EFE7]' : 'bg-[#FBF9F5]';

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-lg border border-[#E4DDD0] ${bgClass} transition-colors duration-200 hover:border-[#9A3412]/50`}
    >
      <Link
        href={`/${locale}/destinations/${destination.slug}`}
        className="block aspect-[4/3] overflow-hidden border-b border-[#E4DDD0] bg-[#E4DDD0]"
      >
        <SafeEditorialImage
          src={destination.heroImageUrl}
          alt={destination.heroAltText || destination.name}
          className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#57534E]">
            {stateName} · {destination.primaryCategorySlug} · {destination.suggestedDaysMin}–
            {destination.suggestedDaysMax} {daysUnit}
          </p>

          <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-[#1C1917]">
            <Link
              href={`/${locale}/destinations/${destination.slug}`}
              className="hover:text-[#9A3412] transition-colors"
            >
              {destination.name}
            </Link>
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{destination.tagline}</p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#E4DDD0] pt-3.5 text-xs">
          <span className="text-[#57534E]">
            {destination.isHiddenGem
              ? hiddenGemLabel
              : destination.hasVirtual3D
                ? virtualLabel
                : destination.bestSeasonLabel || ''}
          </span>

          <Link
            href={`/${locale}/destinations/${destination.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-[#9A3412] hover:text-[#7C2D12]"
          >
            {readMoreLabel}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
