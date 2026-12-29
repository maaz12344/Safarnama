import { Injectable } from '@nestjs/common';
import {
  haversineKm,
  type GeoPoint,
  type MapClientConfigDto,
  type RouteEstimateDto,
  type TransportPreference,
} from '@safarnama/shared-types';
import { getApiEnv } from '../config/env.js';
import type {
  IMapProvider,
  IRoutingProvider,
  MapTileConfig,
  RouteEstimateResult,
} from '../providers/map-provider.interface.js';

@Injectable()
export class MapsService implements IMapProvider, IRoutingProvider {
  getClientTileConfig(): MapTileConfig {
    const env = getApiEnv();
    const styleUrl = env.MAP_STYLE_URL?.trim() || '';
    return {
      provider: env.MAP_PROVIDER,
      styleUrl,
      attributionText: '© Safarnama Cartography · © OpenStreetMap contributors',
    };
  }

  getClientConfig(): MapClientConfigDto {
    const env = getApiEnv();
    const tileConfig = this.getClientTileConfig();
    const hasExternalStyle = tileConfig.styleUrl.length > 0 && env.MAP_PROVIDER !== 'none';

    return {
      provider: tileConfig.provider,
      styleUrl: tileConfig.styleUrl,
      useEmbeddedVectorBasemap: !hasExternalStyle,
      attributionText: tileConfig.attributionText,
      defaultCenter: { lat: 22.3511, lng: 78.6677 },
      defaultZoom: 4.3,
      tilePolicyNote: hasExternalStyle
        ? 'Managed external MapLibre vector/raster style URL active.'
        : 'Embedded archival vector GeoJSON basemap active (zero public OSM tile server traffic). Configure MAP_STYLE_URL for street-level managed tiles.',
    };
  }

  async estimateRoute(
    origin: GeoPoint,
    destination: GeoPoint,
    mode: TransportPreference = 'rail_road',
  ): Promise<RouteEstimateResult & RouteEstimateDto> {
    const straightKm = Math.max(1, haversineKm(origin, destination));

    let detourFactor = 1.28;
    let avgSpeedKmh = 54;
    let terminalOverheadMin = 20;
    let assumptionNote =
      'Estimated overland rail/highway corridor using 1.28× terrain factor over great-circle distance. Not live traffic.';

    if (mode === 'flight_assisted') {
      if (straightKm > 320) {
        detourFactor = 1.06;
        avgSpeedKmh = 640;
        terminalOverheadMin = 150;
        assumptionNote =
          'Estimated air corridor + 150 min airport transit/check-in overhead for legs over 320 km. Not live flight or traffic data.';
      } else {
        detourFactor = 1.25;
        avgSpeedKmh = 48;
        terminalOverheadMin = 20;
        assumptionNote =
          'Short leg (<320 km) routed overland rather than flight-assisted. Estimated only, not live traffic.';
      }
    } else if (mode === 'road_self') {
      detourFactor = 1.32;
      avgSpeedKmh = 48;
      terminalOverheadMin = 15;
      assumptionNote =
        'Estimated highway/state-road drive using 1.32× winding factor and 48 km/h India mixed-highway average. Not live traffic.';
    }

    const distanceKm = Math.max(1, Math.round(straightKm * detourFactor));
    const estimatedDurationMinutes = Math.max(
      10,
      Math.round((distanceKm / avgSpeedKmh) * 60) + (straightKm > 15 ? terminalOverheadMin : 0),
    );

    return {
      origin,
      destination,
      mode,
      distanceKm,
      estimatedDurationMinutes,
      providerName: 'safarnama-corridor-estimator',
      isLiveTraffic: false,
      isEstimated: true,
      assumptionNote,
    };
  }
}
