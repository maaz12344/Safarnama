import { SUPPORTED_LOCALES, type Locale } from '@safarnama/shared-types';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!SUPPORTED_LOCALES.includes(locale as Locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;

  return (
    <div lang={typedLocale} className="flex min-h-screen flex-col">
      <SiteHeader locale={typedLocale} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter locale={typedLocale} />
    </div>
  );
}
