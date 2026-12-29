import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createNestApp } from '../app.factory.js';

describe('Safarnama API Integration (Health, Correlation ID & Error Format)', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createNestApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health returns 200 with standard response envelope and requestId', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/health',
      headers: { 'x-request-id': 'test-corr-001' },
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['x-request-id']).toBe('test-corr-001');

    const body = res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('ok');
    expect(body.data.service).toBe('safarnama-api');
    expect(body.meta.requestId).toBe('test-corr-001');
    expect(body.meta.version).toBe('v1');
  });

  it('GET /api/v1/health/ready returns 200 when DB is up or normalized 503 when DB is offline', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/health/ready',
    });

    expect([200, 503]).toContain(res.statusCode);
    const body = res.json();
    if (res.statusCode === 200) {
      expect(body.success).toBe(true);
      expect(body.data.status).toBe('ready');
    } else {
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('HTTP_503');
      expect(body.error.details.checks.database.status).toBe('down');
    }
  });

  it('GET /api/v1/nonexistent returns normalized 404 error envelope', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/nonexistent',
    });

    expect(res.statusCode).toBe(404);
    const body = res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe('HTTP_404');
    expect(typeof body.error.requestId).toBe('string');
  });
});
