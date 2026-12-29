'use client';

import type { Locale } from '@safarnama/shared-types';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { buildSwitchedLocalePath, WEB_COPY } from '@/lib/i18n';

interface SiteHeaderProps {
  locale: Locale;
}

function LanguageSwitchLink({
  locale,
  pathname,
  label,
}: {
  locale: Locale;
  pathname: string;
  label: string;
}) {
  const searchParams = useSearchParams();
  const targetLocale: Locale = locale === 'en' ? 'hi' : 'en';
  const switchedPath = buildSwitchedLocalePath(pathname, targetLocale, searchParams?.toString());

  return (
    <Link
      href={switchedPath}
      hrefLang={targetLocale}
      className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-[#D6CEBE] bg-[#F3EFE7] px-4 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#E4DDD0] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
    >
      {label}
    </Link>
  );
}

export function SiteHeader({ locale }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname() || `/${locale}`;
  const copy = WEB_COPY[locale];
  const targetLocale: Locale = locale === 'en' ? 'hi' : 'en';
  const fallbackSwitchedPath = buildSwitchedLocalePath(pathname, targetLocale);

  const navItems = [
    { href: `/${locale}`, label: copy.nav.discover },
    { href: `/${locale}/destinations`, label: copy.nav.destinations },
    { href: `/${locale}/map`, label: copy.nav.map },
    { href: `/${locale}/planner`, label: copy.nav.planner },
    { href: `/${locale}/assistant`, label: copy.nav.assistant },
  ];

  const mobileNavItems = [
    ...navItems,
    { href: `/${locale}/states`, label: copy.nav.states },
    { href: `/${locale}/virtual`, label: copy.nav.virtual },
    { href: `/${locale}/ar`, label: copy.nav.ar },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4DDD0] bg-[#FBF9F5]/95 backdrop-blur-sm">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[#9A3412] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#FBF9F5]"
      >
        {copy.skipToContent}
      </a>

      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-3.5">
        <Link
          href={`/${locale}`}
          className="font-display text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
        >
          {copy.brand}
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navItems.map((item) => {
            const active =
              item.href === `/${locale}`
                ? pathname === `/${locale}`
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412] ${
                  active
                    ? 'border-[#9A3412] text-[#1C1917]'
                    : 'border-transparent text-[#57534E] hover:text-[#1C1917] hover:border-[#D6CEBE]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Suspense
            fallback={
              <Link
                href={fallbackSwitchedPath}
                hrefLang={targetLocale}
                className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-[#D6CEBE] bg-[#F3EFE7] px-4 py-2 text-xs font-semibold text-[#1C1917] whitespace-nowrap shrink-0"
              >
                {copy.switchLocaleLabel}
              </Link>
            }
          >
            <LanguageSwitchLink
              locale={locale}
              pathname={pathname}
              label={copy.switchLocaleLabel}
            />
          </Suspense>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle mobile navigation"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D6CEBE] text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E4DDD0] bg-[#FBF9F5] px-6 py-3 flex flex-col gap-1"
        >
          {mobileNavItems.map((item) => {
            const active =
              item.href === `/${locale}`
                ? pathname === `/${locale}`
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-md px-3 py-2.5 text-sm font-medium whitespace-nowrap ${
                  active ? 'bg-[#F3EFE7] text-[#9A3412]' : 'text-[#1C1917] hover:bg-[#F3EFE7]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </header>
  );
}
