import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createNestApp } from '../app.factory.js';
import { VirtualService } from './virtual.service.js';

describe('Virtual Explorer & Heritage AR Reconstruction API (Phases 7 & 8)', () => {
  const virtualService = new VirtualService();
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createNestApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('distinguishes 360 photo from 360 video honestly across all virtual scenes', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/virtual/scenes',
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.success).toBe(true);
    expect(body.data.length).toBeGreaterThanOrEqual(3);

    for (const scene of body.data) {
      expect(scene.panoramaImageUrl).toMatch(/^\/images\/panoramas\/.*\.jpg$/);
      expect(scene.video360Available).toBe(false);
      expect(scene.video360NoteEn.length).toBeGreaterThan(10);
      expect(scene.hotspots.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('separates verified extant masonry from hypothetical interpretive superstructures on all AR models', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/virtual/ar-reconstructions',
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.success).toBe(true);
    expect(body.data.length).toBe(virtualService.getArReconstructions().length);

    for (const model of body.data) {
      const layerKinds = model.layers.map((l: { layerKind: string }) => l.layerKind);
      expect(layerKinds).toContain('verified_extant');
      expect(layerKinds).toContain('interpretive_reconstruction');
      expect(model.provenanceSources.length).toBeGreaterThan(0);
      expect(model.historicalAccuracyNoticeEn.length).toBeGreaterThan(20);
    }
  });
});
