'use client';

import type {
  AttractionSummaryDto,
  DestinationSummaryDto,
  GeoPoint,
  MapClientConfigDto,
} from '@safarnama/shared-types';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';

export interface RouteStopPin {
  orderLabel: string;
  title: string;
  coordinates: GeoPoint;
}

interface SafarnamaMapCanvasProps {
  config: MapClientConfigDto;
  destinations: DestinationSummaryDto[];
  attractions?: AttractionSummaryDto[];
  selectedDestinationSlug?: string | null;
  focusCenter?: GeoPoint | null;
  focusZoom?: number;
  anchorPoint?: { label: string; coordinates: GeoPoint } | null;
  routeLineCoordinates?: GeoPoint[];
  routeStops?: RouteStopPin[];
  onSelectDestination?: (slug: string) => void;
  heightClassName?: string;
}

type GeoJsonPosition = number[];

interface GeoJsonGeometryPolygon {
  type: 'Polygon';
  coordinates: GeoJsonPosition[][];
}

interface GeoJsonGeometryLineString {
  type: 'LineString';
  coordinates: GeoJsonPosition[];
}

interface GeoJsonGeometryPoint {
  type: 'Point';
  coordinates: GeoJsonPosition;
}

interface GeoJsonFeature {
  type: 'Feature';
  properties: Record<string, unknown>;
  geometry: GeoJsonGeometryPolygon | GeoJsonGeometryLineString | GeoJsonGeometryPoint;
}

interface GeoJsonFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

const INDIA_OUTLINE_GEOJSON: GeoJsonFeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { kind: 'mainland' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [68.18, 23.68],
            [69.7, 24.4],
            [70.9, 25.4],
            [70.4, 27.9],
            [73.9, 30.2],
            [74.6, 32.5],
            [73.8, 34.4],
            [75.4, 35.8],
            [77.8, 35.5],
            [79.3, 34.2],
            [78.9, 32.4],
            [79.8, 30.9],
            [81.1, 29.8],
            [83.4, 27.6],
            [85.9, 26.8],
            [88.1, 27.9],
            [89.0, 26.9],
            [91.6, 26.8],
            [94.2, 27.9],
            [97.3, 28.2],
            [95.4, 26.6],
            [94.5, 24.5],
            [93.2, 23.5],
            [92.7, 22.0],
            [91.8, 24.5],
            [89.8, 25.2],
            [88.9, 22.1],
            [87.9, 21.6],
            [86.7, 20.5],
            [84.9, 19.1],
            [82.4, 17.1],
            [80.3, 15.8],
            [80.3, 13.1],
            [79.8, 10.3],
            [78.3, 8.9],
            [77.5, 8.08],
            [76.4, 9.5],
            [75.1, 12.6],
            [74.1, 14.9],
            [72.8, 19.0],
            [72.7, 21.2],
            [70.1, 20.8],
            [69.0, 22.3],
            [68.18, 23.68],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { kind: 'andaman' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [92.4, 13.4],
            [93.1, 13.4],
            [93.1, 10.4],
            [92.4, 10.4],
            [92.4, 13.4],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { kind: 'lakshadweep' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [72.1, 11.4],
            [73.2, 11.4],
            [73.2, 9.9],
            [72.1, 9.9],
            [72.1, 11.4],
          ],
        ],
      },
    },
  ],
};

const GRATICULE_GEOJSON: GeoJsonFeatureCollection = {
  type: 'FeatureCollection',
  features: [
    ...[10, 15, 20, 25, 30, 35].map((lat) => ({
      type: 'Feature' as const,
      properties: {},
      geometry: {
        type: 'LineString' as const,
        coordinates: [
          [66, lat],
          [99, lat],
        ],
      },
    })),
    ...[70, 75, 80, 85, 90, 95].map((lng) => ({
      type: 'Feature' as const,
      properties: {},
      geometry: {
        type: 'LineString' as const,
        coordinates: [
          [lng, 6],
          [lng, 37],
        ],
      },
    })),
  ],
};

function createEmbeddedBasemapStyle(): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      'india-base': {
        type: 'geojson',
        data: INDIA_OUTLINE_GEOJSON,
      },
      'india-graticule': {
        type: 'geojson',
        data: GRATICULE_GEOJSON,
      },
    },
    layers: [
      {
        id: 'bg-sea',
        type: 'background',
        paint: {
          'background-color': '#F3EFE7',
        },
      },
      {
        id: 'graticule-lines',
        type: 'line',
        source: 'india-graticule',
        paint: {
          'line-color': '#E4DDD0',
          'line-width': 1,
          'line-dasharray': [2, 3],
        },
      },
      {
        id: 'india-land-fill',
        type: 'fill',
        source: 'india-base',
        paint: {
          'fill-color': '#FBF9F5',
          'fill-opacity': 0.96,
        },
      },
      {
        id: 'india-land-border',
        type: 'line',
        source: 'india-base',
        paint: {
          'line-color': '#C5BBAE',
          'line-width': 1.5,
        },
      },
    ],
  };
}

export function SafarnamaMapCanvas({
  config,
  destinations,
  attractions = [],
  selectedDestinationSlug,
  focusCenter,
  focusZoom,
  anchorPoint,
  routeLineCoordinates = [],
  routeStops = [],
  onSelectDestination,
  heightClassName = 'h-[520px]',
}: SafarnamaMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const onSelectRef = useRef(onSelectDestination);
  onSelectRef.current = onSelectDestination;

  useEffect(() => {
    if (!containerRef.current) return;

    let map: maplibregl.Map | null = null;
    try {
      const style: string | maplibregl.StyleSpecification =
        !config.useEmbeddedVectorBasemap && config.styleUrl
          ? config.styleUrl
          : createEmbeddedBasemapStyle();

      map = new maplibregl.Map({
        container: containerRef.current,
        style,
        center: [
          focusCenter?.lng ?? config.defaultCenter.lng,
          focusCenter?.lat ?? config.defaultCenter.lat,
        ],
        zoom: focusZoom ?? config.defaultZoom,
        minZoom: 3.4,
        maxZoom: 15,
        attributionControl: false,
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

      map.on('error', () => {
        // Ignore non-fatal style errors cleanly without crashing UI
      });

      map.on('load', () => {
        if (!map) return;

        // Route corridor line
        map.addSource('safarnama-route', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        map.addLayer({
          id: 'safarnama-route-line',
          type: 'line',
          source: 'safarnama-route',
          paint: {
            'line-color': '#1E3A8A',
            'line-width': 2.5,
            'line-dasharray': [2, 1.5],
          },
        });

        // Attractions layer
        map.addSource('safarnama-attractions', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        map.addLayer({
          id: 'safarnama-attractions-dots',
          type: 'circle',
          source: 'safarnama-attractions',
          paint: {
            'circle-color': '#1E3A8A',
            'circle-radius': 5,
            'circle-stroke-width': 1.5,
            'circle-stroke-color': '#FBF9F5',
          },
        });

        // Anchor / User position
        map.addSource('safarnama-anchor', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        map.addLayer({
          id: 'safarnama-anchor-dot',
          type: 'circle',
          source: 'safarnama-anchor',
          paint: {
            'circle-color': '#1C1917',
            'circle-radius': 7,
            'circle-stroke-width': 2.5,
            'circle-stroke-color': '#FBF9F5',
          },
        });

        // Clustered destinations source
        map.addSource('safarnama-destinations', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
          cluster: true,
          clusterMaxZoom: 7,
          clusterRadius: 36,
        });

        map.addLayer({
          id: 'dest-clusters',
          type: 'circle',
          source: 'safarnama-destinations',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': '#9A3412',
            'circle-radius': 16,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#FBF9F5',
          },
        });

        map.addLayer({
          id: 'dest-cluster-count',
          type: 'symbol',
          source: 'safarnama-destinations',
          filter: ['has', 'point_count'],
          layout: {
            'text-field': ['get', 'point_count_abbreviated'],
            'text-size': 12,
          },
          paint: {
            'text-color': '#FBF9F5',
          },
        });

        map.addLayer({
          id: 'dest-unclustered',
          type: 'circle',
          source: 'safarnama-destinations',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-color': [
              'case',
              ['==', ['get', 'selected'], true],
              '#1C1917',
              '#9A3412',
            ],
            'circle-radius': [
              'case',
              ['==', ['get', 'selected'], true],
              10,
              7.5,
            ],
            'circle-stroke-width': 2.5,
            'circle-stroke-color': '#FBF9F5',
          },
        });

        map.addLayer({
          id: 'dest-labels',
          type: 'symbol',
          source: 'safarnama-destinations',
          filter: ['!', ['has', 'point_count']],
          layout: {
            'text-field': ['get', 'name'],
            'text-size': 12,
            'text-offset': [0, 1.3],
            'text-anchor': 'top',
          },
          paint: {
            'text-color': '#1C1917',
            'text-halo-color': '#FBF9F5',
            'text-halo-width': 1.5,
          },
        });

        // Route stop sequence labels
        map.addSource('safarnama-route-stops', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        map.addLayer({
          id: 'route-stops-circle',
          type: 'circle',
          source: 'safarnama-route-stops',
          paint: {
            'circle-color': '#9A3412',
            'circle-radius': 11,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#FBF9F5',
          },
        });
        map.addLayer({
          id: 'route-stops-label',
          type: 'symbol',
          source: 'safarnama-route-stops',
          layout: {
            'text-field': ['get', 'orderLabel'],
            'text-size': 11,
          },
          paint: {
            'text-color': '#FBF9F5',
          },
        });

        map.on('click', 'dest-clusters', async (e) => {
          if (!map) return;
          const features = map.queryRenderedFeatures(e.point, { layers: ['dest-clusters'] });
          const clusterId = features[0]?.properties?.cluster_id;
          const source = map.getSource('safarnama-destinations') as maplibregl.GeoJSONSource | undefined;
          if (!source || clusterId === undefined) return;
          const zoom = await source.getClusterExpansionZoom(clusterId);
          const coords = (features[0]?.geometry as GeoJsonGeometryPoint | undefined)?.coordinates;
          if (coords && coords.length >= 2) {
            map.easeTo({ center: [coords[0]!, coords[1]!], zoom });
          }
        });

        map.on('click', 'dest-unclustered', (e) => {
          const slug = e.features?.[0]?.properties?.slug;
          if (typeof slug === 'string' && onSelectRef.current) {
            onSelectRef.current(slug);
          }
        });

        map.on('mouseenter', 'dest-unclustered', () => {
          if (map) map.getCanvas().style.cursor = 'pointer';
        });
        map.on('mouseleave', 'dest-unclustered', () => {
          if (map) map.getCanvas().style.cursor = '';
        });

        setMapReady(true);
      });

      mapRef.current = map;
    } catch {
      setWebglError(true);
    }

    return () => {
      setMapReady(false);
      map?.remove();
      mapRef.current = null;
    };
  }, [config.useEmbeddedVectorBasemap, config.styleUrl]);

  // Update GeoJSON layers reactively
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const destSource = map.getSource('safarnama-destinations') as
      | maplibregl.GeoJSONSource
      | undefined;
    if (destSource) {
      destSource.setData({
        type: 'FeatureCollection',
        features: destinations.map((d) => ({
          type: 'Feature',
          properties: {
            slug: d.slug,
            name: d.name,
            selected: d.slug === selectedDestinationSlug,
          },
          geometry: {
            type: 'Point',
            coordinates: [d.coordinates.lng, d.coordinates.lat],
          },
        })),
      });
    }

    const attrSource = map.getSource('safarnama-attractions') as
      | maplibregl.GeoJSONSource
      | undefined;
    if (attrSource) {
      attrSource.setData({
        type: 'FeatureCollection',
        features: attractions.map((a) => ({
          type: 'Feature',
          properties: { slug: a.slug, name: a.name },
          geometry: {
            type: 'Point',
            coordinates: [a.coordinates.lng, a.coordinates.lat],
          },
        })),
      });
    }

    const anchorSource = map.getSource('safarnama-anchor') as
      | maplibregl.GeoJSONSource
      | undefined;
    if (anchorSource) {
      anchorSource.setData({
        type: 'FeatureCollection',
        features: anchorPoint
          ? [
              {
                type: 'Feature',
                properties: { label: anchorPoint.label },
                geometry: {
                  type: 'Point',
                  coordinates: [anchorPoint.coordinates.lng, anchorPoint.coordinates.lat],
                },
              },
            ]
          : [],
      });
    }

    const routeSource = map.getSource('safarnama-route') as maplibregl.GeoJSONSource | undefined;
    if (routeSource) {
      routeSource.setData({
        type: 'FeatureCollection',
        features:
          routeLineCoordinates.length >= 2
            ? [
                {
                  type: 'Feature',
                  properties: {},
                  geometry: {
                    type: 'LineString',
                    coordinates: routeLineCoordinates.map((p) => [p.lng, p.lat]),
                  },
                },
              ]
            : [],
      });
    }

    const routeStopsSource = map.getSource('safarnama-route-stops') as
      | maplibregl.GeoJSONSource
      | undefined;
    if (routeStopsSource) {
      routeStopsSource.setData({
        type: 'FeatureCollection',
        features: routeStops.map((s) => ({
          type: 'Feature',
          properties: { orderLabel: s.orderLabel, title: s.title },
          geometry: {
            type: 'Point',
            coordinates: [s.coordinates.lng, s.coordinates.lat],
          },
        })),
      });
    }
  }, [
    mapReady,
    destinations,
    attractions,
    selectedDestinationSlug,
    anchorPoint,
    routeLineCoordinates,
    routeStops,
  ]);

  // Smooth camera updates respecting reduced motion
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !focusCenter) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      map.jumpTo({
        center: [focusCenter.lng, focusCenter.lat],
        ...(focusZoom ? { zoom: focusZoom } : {}),
      });
    } else {
      map.flyTo({
        center: [focusCenter.lng, focusCenter.lat],
        ...(focusZoom ? { zoom: focusZoom } : {}),
        duration: 650,
      });
    }
  }, [mapReady, focusCenter, focusZoom]);

  if (webglError) {
    return (
      <div
        className={`flex items-center justify-center rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-6 text-center text-xs text-[#57534E] ${heightClassName}`}
      >
        Interactive WebGL canvas unavailable in this browser context. Use the synchronized directory list beside this panel.
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-lg border border-[#D6CEBE] bg-[#F3EFE7]">
      <div
        ref={containerRef}
        className={`w-full ${heightClassName}`}
        aria-label="Safarnama interactive MapLibre India map"
      />
      <div className="border-t border-[#E4DDD0] bg-[#FBF9F5] px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#57534E]">
        <span>{config.attributionText}</span>
        <span className="font-mono">{config.tilePolicyNote}</span>
      </div>
    </div>
  );
}
