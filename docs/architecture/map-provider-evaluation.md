# Map & Routing Provider Evaluation (Phase 4)

## 1. Architecture Overview (`IMapProvider` & `IRoutingProvider`)
Safarnama isolates all cartographic rendering and corridor travel-time estimation behind provider abstractions defined in `apps/api/src/providers/map-provider.interface.ts` and served by `apps/api/src/maps/maps.service.ts`:

- **Client Engine:** `maplibre-gl` (`SafarnamaMapCanvas.tsx`), rendered strictly inside a `use client` wrapper with WebGL context-creation failure handling and an accessible list-first toggle on mobile/desktop.
- **Basemap Zero-Abuse Policy:** Safarnama never sends production map traffic to `tile.openstreetmap.org`, in compliance with the OpenStreetMap Foundation Tile Usage Policy.
  - When `MAP_STYLE_URL` is unset, `GET /api/v1/maps/config` signals `useEmbeddedVectorBasemap: true` so the client renders an offline-safe archival GeoJSON basemap of India (`#FBF9F5` / `#F3EFE7` / `#E4DDD0` tokens) with destination clustering, attraction markers, and itinerary `LineString` overlays—incurring **0 external tile requests**.
  - When `MAP_STYLE_URL` is configured, MapLibre consumes a managed vector style URL with attribution text supplied by the backend (`© Safarnama Cartography · © OpenStreetMap contributors`).

---

## 2. Managed Tile Provider Comparison (India Production Traffic)

| Provider | Tile Format | Free / Entry Quota | Paid Pricing Tier (Indicative) | Attribution & Licensing | Production Fit for Safarnama |
|---|---|---|---|---|---|
| **MapTiler Cloud** | Vector (`.pbf`) + Satellite raster | 100,000 map tile/session requests/month (non-commercial dev) | ~$25/mo for 1M tile requests or flex usage | Requires `© MapTiler © OpenStreetMap contributors` | Best turnkey MapLibre style compatibility + Hindi/Devanagari label sprites |
| **Protomaps (Self-Hosted PMTiles on Cloudflare R2)** | Single `.pmtiles` archive via HTTP Range requests | Zero per-tile API fee (R2 zero egress fees) | ~$0.015/GB-month R2 storage (~10 GB India extract ≈ $0.15/mo + CDN requests) | Open data (`© OpenStreetMap contributors`) + BSD-3 PMTiles | Lowest marginal cost at high Indian traffic scale; aligns cleanly with existing R2 CDN |
| **Stadia Maps** | Vector (Alidade Smooth / Outdoors) | 200,000 credits/month (dev/non-commercial) | Starting ~$20/mo for 2M credits | `© Stadia Maps © OpenMapTiles © OpenStreetMap contributors` | Clean editorial palette alignment with custom MapLibre style overrides |
| **Public `tile.openstreetmap.org`** | Raster PNG | Prohibited for commercial/app traffic | N/A — policy forbids app embedding | N/A | **Rejected** per Phase 1 architectural decision |

**Recommended Production Progression:** Start with embedded GeoJSON basemap in local/CI environments, evaluate **MapTiler Cloud** during early launch for instant street-level styling, and migrate to **Protomaps `.pmtiles` on Cloudflare R2** once monthly map views exceed 500K sessions.

---

## 3. Indian Official Boundary Compliance Note
- Public OpenStreetMap administrative borders do not automatically match Survey of India official depictions of Jammu & Kashmir, Ladakh, and northeastern borders.
- Before public nationwide launch, Safarnama's production vector style (`MAP_STYLE_URL`) must either source Survey of India-compliant boundary vector tiles (`GeoJSON` / `PMTiles` overlay layer) or suppress disputed international boundary lines while rendering Indian State/UT administrative clusters accurately.

---

## 4. Routing Provider (`IRoutingProvider`)
- **Current Implementation (`safarnama-corridor-estimator`):** Computes great-circle Haversine distance multiplied by terrain detour factors (`1.28×` rail/road, `1.32×` self-drive highway, `1.06×` air > 320 km) and conservative Indian corridor speeds (`54 km/h` rail/road, `48 km/h` highway, `640 km/h + 150m terminal` flight).
- **Mandatory Honesty Flags:** Every response from `GET /api/v1/maps/route-estimate` explicitly sets:
  - `isLiveTraffic: false`
  - `isEstimated: true`
  - `assumptionNote` detailing terrain factor and non-live caveat.
- **Future Managed Matrix Routing:** When commercial routing (`ROUTING_API_KEY` via OpenRouteService, GraphHopper, or OSRM self-hosted India graph) is enabled, corridor lookups will cache into PostgreSQL table `route_estimates_cache` (`0003_phase5_trips.sql`) to minimize paid matrix calls.
