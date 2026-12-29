import type { GeoPoint } from '@safarnama/shared-types';

export interface MapTileConfig {
  provider: 'maplibre-osm' | 'mapbox' | 'none';
  styleUrl: string;
  attributionText: string;
}

export interface RouteEstimateResult {
  origin: GeoPoint;
  destination: GeoPoint;
  distanceKm: number;
  estimatedDurationMinutes: number;
  providerName: string;
  isLiveTraffic: false;
}

export interface IMapProvider {
  getClientTileConfig(): MapTileConfig;
}

export interface IRoutingProvider {
  estimateRoute(origin: GeoPoint, destination: GeoPoint): Promise<RouteEstimateResult>;
}
