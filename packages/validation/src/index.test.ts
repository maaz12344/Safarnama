import { describe, expect, it } from 'vitest';
import {
  canTransitionCmsStatus,
  CreateDestinationCmsSchema,
  GeoPointSchema,
  NearbyQuerySchema,
  PaginationQuerySchema,
  SafeHttpUrlSchema,
} from './index.js';

describe('@safarnama/validation', () => {
  it('coerces valid pagination parameters and clamps bounds', () => {
    expect(PaginationQuerySchema.parse({ page: '2', limit: '25' })).toEqual({
      page: 2,
      limit: 25,
    });
    expect(() => PaginationQuerySchema.parse({ page: 0, limit: 10 })).toThrow();
    expect(() => PaginationQuerySchema.parse({ page: 1, limit: 500 })).toThrow();
  });

  it('validates WGS84 coordinates and rejects out-of-range latitude/longitude', () => {
    expect(GeoPointSchema.parse({ lat: 15.335, lng: 76.46 })).toEqual({
      lat: 15.335,
      lng: 76.46,
    });
    expect(() => GeoPointSchema.parse({ lat: 95, lng: 76.46 })).toThrow();
  });

  it('rejects unsafe URL schemes and accepts https URLs', () => {
    expect(SafeHttpUrlSchema.parse('https://asi.nic.in/hampi')).toBe('https://asi.nic.in/hampi');
    expect(() => SafeHttpUrlSchema.parse('javascript:alert(1)')).toThrow();
    expect(() => SafeHttpUrlSchema.parse('data:text/html,<script>')).toThrow();
  });

  it('enforces editorial CMS state transitions accurately', () => {
    expect(canTransitionCmsStatus('draft', 'in_review')).toBe(true);
    expect(canTransitionCmsStatus('in_review', 'published')).toBe(true);
    expect(canTransitionCmsStatus('published', 'archived')).toBe(true);
    expect(canTransitionCmsStatus('archived', 'draft')).toBe(true);
    expect(canTransitionCmsStatus('draft', 'published')).toBe(false);
    expect(canTransitionCmsStatus('archived', 'published')).toBe(false);
  });

  it('validates nearby query defaults and CMS destination draft payloads', () => {
    expect(NearbyQuerySchema.parse({ lat: '26.9124', lng: '75.7873' })).toEqual({
      lat: 26.9124,
      lng: 75.7873,
      radiusKm: 100,
      limit: 15,
      locale: 'en',
    });

    const parsed = CreateDestinationCmsSchema.parse({
      slug: 'sanchi-stupa',
      stateCode: 'mp',
      primaryCategorySlug: 'heritage',
      coordinates: { lat: 23.4793, lng: 77.7396 },
      authorHandle: 'editorial-desk',
      translations: [
        {
          locale: 'en',
          name: 'Sanchi',
          tagline: 'Buddhist monastic complex and Great Stupa',
          overview:
            'Ancient Buddhist architectural monument dating back to the Maurya dynasty in Madhya Pradesh.',
        },
      ],
    });
    expect(parsed.stateCode).toBe('MP');
    expect(parsed.suggestedDaysMin).toBe(2);
  });
});
