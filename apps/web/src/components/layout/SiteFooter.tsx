import type { Locale } from '@safarnama/shared-types';
import Link from 'next/link';
import { WEB_COPY } from '@/lib/i18n';
import { Container } from '../ui/Container';

interface SiteFooterProps {
  locale: Locale;
}

export function SiteFooter({ locale }: SiteFooterProps) {
  const copy = WEB_COPY[locale].footer;
  const nav = WEB_COPY[locale].nav;
  return (
    <footer className="mt-20 border-t border-[#E4DDD0] bg-[#F3EFE7]">
      <Container className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 py-10 text-xs text-[#57534E]">
        <div className="space-y-1.5 max-w-xl">
          <p className="font-semibold text-[#1C1917]">{copy.tagline}</p>
          <p>{copy.scope}</p>
          <p className="font-mono text-[11px]">{copy.phase}</p>
        </div>
        <div className="flex flex-wrap items-center gap-5 font-medium text-[#1C1917]">
          <Link href={`/${locale}/destinations`} className="hover:text-[#9A3412] transition-colors">
            {nav.destinations}
          </Link>
          <Link href={`/${locale}/states`} className="hover:text-[#9A3412] transition-colors">
            {nav.states}
          </Link>
          <Link href={`/${locale}/map`} className="hover:text-[#9A3412] transition-colors">
            {nav.map}
          </Link>
          <Link href={`/${locale}/planner`} className="hover:text-[#9A3412] transition-colors">
            {nav.planner}
          </Link>
          <Link href={`/${locale}/assistant`} className="hover:text-[#9A3412] transition-colors">
            {nav.assistant}
          </Link>
          <Link href={`/${locale}/virtual`} className="hover:text-[#9A3412] transition-colors">
            {nav.virtual}
          </Link>
          <Link href={`/${locale}/ar`} className="hover:text-[#9A3412] transition-colors">
            {nav.ar}
          </Link>
          <Link href={`/${locale}/status`} className="hover:text-[#9A3412] transition-colors">
            {copy.statusLink}
          </Link>
        </div>
      </Container>
    </footer>
  );
}
