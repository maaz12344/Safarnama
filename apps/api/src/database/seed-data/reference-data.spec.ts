import { describe, expect, it } from 'vitest';
import {
  ALL_14_CATEGORIES,
  ALL_36_STATES_AND_UTS,
  GEOGRAPHICAL_REGIONS,
  PILOT_DESTINATIONS,
} from './reference-data.js';

describe('Safarnama Seed Reference Dataset Integrity', () => {
  it('covers all 28 Indian States and 8 Union Territories without duplicates', () => {
    const states = ALL_36_STATES_AND_UTS.filter((item) => item.territoryType === 'state');
    const uts = ALL_36_STATES_AND_UTS.filter((item) => item.territoryType === 'ut');
    const uniqueCodes = new Set(ALL_36_STATES_AND_UTS.map((item) => item.code));

    expect(states).toHaveLength(28);
    expect(uts).toHaveLength(8);
    expect(uniqueCodes.size).toBe(36);

    for (const territory of ALL_36_STATES_AND_UTS) {
      expect(territory.nameEn.trim().length).toBeGreaterThan(1);
      expect(territory.nameHi.trim().length).toBeGreaterThan(1);
      expect(territory.capitalEn.trim().length).toBeGreaterThan(1);
      expect(territory.capitalHi.trim().length).toBeGreaterThan(1);
      expect(territory.centroid.lat).toBeGreaterThanOrEqual(6);
      expect(territory.centroid.lat).toBeLessThanOrEqual(38);
      expect(territory.centroid.lng).toBeGreaterThanOrEqual(68);
      expect(territory.centroid.lng).toBeLessThanOrEqual(98);
    }
  });

  it('includes all 14 tourism categories and 8 geographical regions', () => {
    expect(ALL_14_CATEGORIES).toHaveLength(14);
    expect(GEOGRAPHICAL_REGIONS).toHaveLength(8);
    expect(new Set(ALL_14_CATEGORIES.map((c) => c.slug)).size).toBe(14);
  });

  it('provides bilingual EN/HI pilot dossiers with valid state references and both published and draft samples', () => {
    const validStateCodes = new Set(ALL_36_STATES_AND_UTS.map((s) => s.code));
    const statuses = new Set(PILOT_DESTINATIONS.map((d) => d.cmsStatus));

    expect(statuses.has('published')).toBe(true);
    expect(statuses.has('draft')).toBe(true);

    for (const dest of PILOT_DESTINATIONS) {
      expect(validStateCodes.has(dest.stateCode)).toBe(true);
      expect(dest.en.name.trim().length).toBeGreaterThan(1);
      expect(dest.hi.name.trim().length).toBeGreaterThan(1);
      expect(dest.heroImageUrl.startsWith('/images/')).toBe(true);
    }
  });
});
