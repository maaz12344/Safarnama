import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createNestApp } from '../app.factory.js';
import { MapsService } from './maps.service.js';

describe('MapsService & /api/v1/maps endpoints (Phase 4)', () => {
  const mapsService = new MapsService();
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await createNestApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns MapLibre config with attribution and embedded fallback when MAP_STYLE_URL is unset', () => {
    const config = mapsService.getClientConfig();
    expect(config.attributionText).toContain('OpenStreetMap');
    expect(config.useEmbeddedVectorBasemap).toBe(true);
    expect(config.defaultCenter.lat).toBeCloseTo(22.3511, 2);
    expect(config.defaultCenter.lng).toBeCloseTo(78.6677, 2);
  });

  it('marks every corridor route estimate as non-live and estimated', async () => {
    const bengaluru = { lat: 12.9716, lng: 77.5946 };
    const hampi = { lat: 15.335, lng: 76.46 };

    const railEstimate = await mapsService.estimateRoute(bengaluru, hampi, 'rail_road');
    expect(railEstimate.isLiveTraffic).toBe(false);
    expect(railEstimate.isEstimated).toBe(true);
    expect(railEstimate.distanceKm).toBeGreaterThan(280);
    expect(railEstimate.estimatedDurationMinutes).toBeGreaterThan(200);

    const delhi = { lat: 28.6139, lng: 77.209 };
    const leh = { lat: 34.1526, lng: 77.5771 };
    const flightEstimate = await mapsService.estimateRoute(delhi, leh, 'flight_assisted');
    expect(flightEstimate.isLiveTraffic).toBe(false);
    expect(flightEstimate.isEstimated).toBe(true);
    expect(flightEstimate.assumptionNote.toLowerCase()).toContain('air corridor');
  });

  it('GET /api/v1/maps/config and /api/v1/maps/route-estimate respond with normalized envelopes', async () => {
    const configRes = await app.inject({
      method: 'GET',
      url: '/api/v1/maps/config',
    });
    expect(configRes.statusCode).toBe(200);
    const configBody = configRes.json();
    expect(configBody.success).toBe(true);
    expect(configBody.data.attributionText).toContain('Safarnama');

    const routeRes = await app.inject({
      method: 'GET',
      url: '/api/v1/maps/route-estimate?originLat=28.6139&originLng=77.209&destLat=26.9124&destLng=75.7873&mode=road_self',
    });
    expect(routeRes.statusCode).toBe(200);
    const routeBody = routeRes.json();
    expect(routeBody.success).toBe(true);
    expect(routeBody.data.isLiveTraffic).toBe(false);
    expect(routeBody.data.isEstimated).toBe(true);
    expect(routeBody.data.distanceKm).toBeGreaterThan(200);
  });
});
