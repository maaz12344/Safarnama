import { formatInr, haversineKm } from '@safarnama/shared-types';
import { describe, expect, it } from 'vitest';
import { getPublicEnv } from './env';
import { buildSwitchedLocalePath, resolveLocale, WEB_COPY } from './i18n';

describe('apps/web environment, bilingual shell copy & shared utilities', () => {
  it('resolves English and Hindi locales with complete Phase 3-5 navigation copy', () => {
    expect(resolveLocale('en')).toBe('en');
    expect(resolveLocale('hi')).toBe('hi');
    expect(resolveLocale('unknown')).toBe('en');

    expect(WEB_COPY.en.brand).toBe('Safarnama');
    expect(WEB_COPY.hi.brand).toBe('सफ़रनामा');
    expect(WEB_COPY.en.nav.map).toBe('Map');
    expect(WEB_COPY.hi.nav.planner).toBe('यात्रा योजनाकार');
    expect(WEB_COPY.en.nav.assistant).toBe('AI Guide');
    expect(WEB_COPY.hi.nav.assistant).toBe('AI मार्गदर्शक');
    expect(WEB_COPY.en.virtualPage.photo360Tab).toBe('360° Photo');
    expect(WEB_COPY.hi.arPage.extantOnlyLabel).toContain('सत्यापित');
  });

  it('preserves pathname and query parameters when switching between /en and /hi', () => {
    expect(buildSwitchedLocalePath('/en/destinations', 'hi', 'q=hampi&season=winter')).toBe(
      '/hi/destinations?q=hampi&season=winter',
    );
    expect(buildSwitchedLocalePath('/hi/planner', 'en', '?share=abc123')).toBe(
      '/en/planner?share=abc123',
    );
    expect(buildSwitchedLocalePath('/en', 'hi')).toBe('/hi');
  });

  it('formats INR currency and computes accurate great-circle distance in India', () => {
    const formatted = formatInr(24500, 'en');
    expect(formatted).toContain('24,500');

    const delhiToJaipur = haversineKm(
      { lat: 28.6139, lng: 77.209 },
      { lat: 26.9124, lng: 75.7873 },
    );
    expect(delhiToJaipur).toBeGreaterThan(220);
    expect(delhiToJaipur).toBeLessThan(270);
  });

  it('validates default public environment configuration without secrets', () => {
    const env = getPublicEnv();
    expect(env.NEXT_PUBLIC_APP_NAME).toBe('Safarnama');
    expect(env.NEXT_PUBLIC_DEFAULT_LOCALE).toBe('en');
  });
});
