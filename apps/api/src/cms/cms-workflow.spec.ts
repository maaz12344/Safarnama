import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createNestApp } from '../app.factory.js';
import { resetApiEnvCache } from '../config/env.js';
import { DatabaseService } from '../database/database.service.js';

describe('Safarnama Phase 2 API & CMS Integration', () => {
  let app: NestFastifyApplication;
  const mockExecute = vi.fn();
  const mockSelect = vi.fn();
  const mockTransaction = vi.fn();

  beforeAll(async () => {
    process.env.CMS_API_TOKEN = 'test-editorial-secret-token';
    resetApiEnvCache();

    app = await createNestApp();
    const dbService = app.get(DatabaseService);
    Object.defineProperty(dbService, 'db', {
      value: {
        execute: mockExecute,
        select: mockSelect,
        transaction: mockTransaction,
      },
      configurable: true,
    });

    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CMS_API_TOKEN = 'test-editorial-secret-token';
    resetApiEnvCache();
  });

  afterAll(async () => {
    delete process.env.CMS_API_TOKEN;
    resetApiEnvCache();
    if (app) {
      await app.close();
    }
  });

  it('GET /api/v1/states returns paginated states list in standard API envelope', async () => {
    mockExecute
      .mockResolvedValueOnce({ rows: [{ total: '36' }] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: '11111111-1111-4111-8111-111111111111',
            code: 'KA',
            territory_type: 'state',
            region: 'South',
            name_en: 'Karnataka',
            name_hi: 'कर्नाटक',
            capital_en: 'Bengaluru',
            capital_hi: 'बेंगलुरु',
            lat: 12.9716,
            lng: 77.5946,
            published_count: 1,
          },
        ],
      });

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/states?type=state&page=1&limit=10',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.success).toBe(true);
    expect(body.data.pagination.total).toBe(36);
    expect(body.data.items[0].code).toBe('KA');
    expect(body.data.items[0].nameHi).toBe('कर्नाटक');
  });

  it('GET /api/v1/destinations/nearby validates coordinates and executes PostGIS nearby query', async () => {
    const badRes = await app.inject({
      method: 'GET',
      url: '/api/v1/destinations/nearby?lat=180&lng=76.46',
    });
    expect(badRes.statusCode).toBe(400);

    mockExecute.mockResolvedValueOnce({
      rows: [
        {
          id: '22222222-2222-4222-8222-222222222222',
          slug: 'hampi',
          state_code: 'KA',
          state_name_en: 'Karnataka',
          state_name_hi: 'कर्नाटक',
          region_name_en: 'Deccan Plateau',
          primary_category_slug: 'heritage',
          lat: 15.335,
          lng: 76.46,
          distance_km: 0,
          suggested_days_min: 2,
          suggested_days_max: 3,
          confidence_level: 'verified_cross_checked',
          cms_status: 'published',
          published_at: '2026-12-29T00:00:00.000Z',
          name: 'Hampi',
          tagline: 'Vijayanagara-era stone capital',
          overview: 'UNESCO World Heritage site.',
          hero_image_url: '/images/hero_hampi_heritage_1798546108101.jpg',
          hero_alt_text: 'Hampi stone mandapa',
        },
      ],
    });

    const okRes = await app.inject({
      method: 'GET',
      url: '/api/v1/destinations/nearby?lat=15.335&lng=76.46&radiusKm=50&locale=en',
    });

    expect(okRes.statusCode).toBe(200);
    const body = okRes.json();
    expect(body.success).toBe(true);
    expect(body.data).toHaveLength(1);
    expect(body.data[0].slug).toBe('hampi');
    expect(mockExecute).toHaveBeenCalledTimes(1);
  });

  it('protects /api/v1/cms/* routes with Bearer authentication', async () => {
    const missingAuth = await app.inject({
      method: 'GET',
      url: '/api/v1/cms/destinations',
    });
    expect(missingAuth.statusCode).toBe(401);

    const wrongAuth = await app.inject({
      method: 'GET',
      url: '/api/v1/cms/destinations',
      headers: { authorization: 'Bearer wrong-token' },
    });
    expect(wrongAuth.statusCode).toBe(401);

    process.env.CMS_API_TOKEN = '';
    resetApiEnvCache();
    const unconfiguredAuth = await app.inject({
      method: 'GET',
      url: '/api/v1/cms/destinations',
      headers: { authorization: 'Bearer test-editorial-secret-token' },
    });
    expect(unconfiguredAuth.statusCode).toBe(503);
  });

  it('enforces CMS Zod validation, workflow transitions, reviewer role, and source attribution rules', async () => {
    const destId = '33333333-3333-4333-8333-333333333333';

    // 1. Reject invalid transition draft -> published
    mockTransaction.mockImplementationOnce(async (cb: (tx: unknown) => Promise<unknown>) =>
      cb({
        select: () => ({
          from: () => ({
            where: async () => [{ id: destId, cmsStatus: 'draft', publishedAt: null, archivedAt: null }],
          }),
        }),
      }),
    );

    const invalidTransition = await app.inject({
      method: 'POST',
      url: `/api/v1/cms/destinations/${destId}/transition`,
      headers: { authorization: 'Bearer test-editorial-secret-token' },
      payload: {
        targetStatus: 'published',
        actorHandle: 'editorial-review',
        reason: 'Attempt direct publish without review',
      },
    });
    expect(invalidTransition.statusCode).toBe(400);

    // 2. Reject editor trying to publish an in_review record (403 Forbidden)
    let selectStep = 0;
    mockTransaction.mockImplementationOnce(async (cb: (tx: unknown) => Promise<unknown>) =>
      cb({
        select: () => ({
          from: () => ({
            where: async () => {
              selectStep += 1;
              if (selectStep === 1) {
                return [{ id: destId, cmsStatus: 'in_review', publishedAt: null, archivedAt: null }];
              }
              return [{ id: 'contrib-1', role: 'editor' }];
            },
          }),
        }),
      }),
    );

    const editorPublish = await app.inject({
      method: 'POST',
      url: `/api/v1/cms/destinations/${destId}/transition`,
      headers: { authorization: 'Bearer test-editorial-secret-token' },
      payload: {
        targetStatus: 'published',
        actorHandle: 'editorial-desk',
        reason: 'Editor attempting self-publish',
      },
    });
    expect(editorPublish.statusCode).toBe(403);

    // 3. Succeed when reviewer publishes an in_review record with source link & EN translation
    let okStep = 0;
    mockTransaction.mockImplementationOnce(async (cb: (tx: unknown) => Promise<unknown>) =>
      cb({
        select: () => ({
          from: () => ({
            where: async () => {
              okStep += 1;
              if (okStep === 1) {
                return [{ id: destId, cmsStatus: 'in_review', publishedAt: null, archivedAt: null }];
              }
              if (okStep === 2) {
                return [{ id: 'reviewer-1', role: 'reviewer' }];
              }
              if (okStep === 3) {
                return [{ id: 'source-link-1' }];
              }
              if (okStep === 4) {
                return [{ id: 'en-trans-1' }];
              }
              return [{ maxRev: 2 }];
            },
          }),
        }),
        update: () => ({
          set: () => ({
            where: async () => undefined,
          }),
        }),
        insert: () => ({
          values: async () => undefined,
        }),
      }),
    );

    const reviewerPublish = await app.inject({
      method: 'POST',
      url: `/api/v1/cms/destinations/${destId}/transition`,
      headers: { authorization: 'Bearer test-editorial-secret-token' },
      payload: {
        targetStatus: 'published',
        actorHandle: 'editorial-review',
        reason: 'Verified against UNESCO and ASI sources',
      },
    });

    expect(reviewerPublish.statusCode).toBe(201);
    const body = reviewerPublish.json();
    expect(body.success).toBe(true);
    expect(body.data.fromStatus).toBe('in_review');
    expect(body.data.toStatus).toBe('published');
    expect(body.data.revisionNumber).toBe(3);
    expect(body.data.publishedAt).toBeTruthy();
  });
});
