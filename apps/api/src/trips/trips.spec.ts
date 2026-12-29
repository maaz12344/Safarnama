import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createNestApp } from '../app.factory.js';

describe('Trips API Integration (Phase 5 preview, save, owner-token guard & shared read-only)', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createNestApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('generates preview, persists trip, enforces x-trip-owner-token on PATCH, and returns sanitized shared DTO', async () => {
    // 1. Preview generation
    const previewRes = await app.inject({
      method: 'POST',
      url: '/api/v1/trips/generate-preview',
      payload: {
        title: 'Karnataka & Kerala Arc',
        locale: 'en',
        originLabel: 'Bengaluru',
        originCoordinates: { lat: 12.9716, lng: 77.5946 },
        destinationSlugs: ['hampi', 'alleppey-backwaters'],
        totalDays: 5,
        travellersCount: 2,
        pace: 'balanced',
        budgetTier: 'midrange',
        transportPreference: 'rail_road',
        accessibilityRequired: false,
        familyFriendly: true,
        interests: ['heritage', 'nature'],
      },
    });

    expect(previewRes.statusCode).toBe(201);
    const previewBody = previewRes.json();
    expect(previewBody.success).toBe(true);
    expect(previewBody.data.days).toHaveLength(5);
    expect(previewBody.data.budget.currency).toBe('INR');

    // 2. Persist trip and receive one-time ownerToken + shareSlug
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/trips',
      payload: {
        title: previewBody.data.title,
        locale: 'en',
        originLabel: previewBody.data.originLabel,
        originCoordinates: previewBody.data.originCoordinates,
        totalDays: previewBody.data.totalDays,
        travellersCount: previewBody.data.travellersCount,
        pace: previewBody.data.pace,
        budgetTier: previewBody.data.budgetTier,
        transportPreference: previewBody.data.transportPreference,
        accessibilityRequired: false,
        familyFriendly: true,
        interests: ['heritage'],
        orderedDestinationSlugs: previewBody.data.orderedDestinationSlugs,
        days: previewBody.data.days,
      },
    });

    expect(createRes.statusCode).toBe(201);
    const createBody = createRes.json();
    expect(createBody.success).toBe(true);
    const { id, shareSlug, ownerToken } = createBody.data;
    expect(typeof id).toBe('string');
    expect(typeof shareSlug).toBe('string');
    expect(typeof ownerToken).toBe('string');

    // 3. PATCH without token -> 401
    const unauthPatch = await app.inject({
      method: 'PATCH',
      url: `/api/v1/trips/${id}`,
      payload: { title: 'Unauthorized Rename' },
    });
    expect(unauthPatch.statusCode).toBe(401);

    // 4. PATCH with wrong token -> 403
    const forbiddenPatch = await app.inject({
      method: 'PATCH',
      url: `/api/v1/trips/${id}`,
      headers: { 'x-trip-owner-token': 'incorrect-token-value-123456' },
      payload: { title: 'Forbidden Rename' },
    });
    expect(forbiddenPatch.statusCode).toBe(403);

    // 5. PATCH with valid owner token -> 200
    const validPatch = await app.inject({
      method: 'PATCH',
      url: `/api/v1/trips/${id}`,
      headers: { 'x-trip-owner-token': ownerToken },
      payload: { title: 'Karnataka Heritage & Backwaters', budgetTier: 'comfort' },
    });
    expect(validPatch.statusCode).toBe(200);
    const patchBody = validPatch.json();
    expect(patchBody.data.title).toBe('Karnataka Heritage & Backwaters');
    expect(patchBody.data.budget.tier).toBe('comfort');

    // 6. GET shared read-only view omits ownerToken and ownerTokenHash
    const sharedRes = await app.inject({
      method: 'GET',
      url: `/api/v1/trips/shared/${shareSlug}`,
    });
    expect(sharedRes.statusCode).toBe(200);
    const sharedBody = sharedRes.json();
    expect(sharedBody.success).toBe(true);
    expect(sharedBody.data.title).toBe('Karnataka Heritage & Backwaters');
    expect(sharedBody.data.ownerToken).toBeUndefined();
    expect(sharedBody.data.ownerTokenHash).toBeUndefined();
  });
});
