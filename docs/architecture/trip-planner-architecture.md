# Intelligent Trip Planner Architecture (Phase 5)

## 1. Design Principles & Non-Booking Boundary
Safarnama's Trip Planner (`apps/api/src/trips/*`, `apps/web/src/components/planner/TripPlannerWorkspace.tsx`) provides multi-day itinerary generation, geographic stop ordering, pacing checks, and transparent **INR** cost estimation. In strict accordance with Safarnama's MVP scope:
- **Zero Bookings or Payments:** The planner never simulates ticket purchases, hotel reservations, dynamic pricing APIs, or payment checkouts.
- **Honest Estimates:** Travel distances/times carry explicit non-live disclaimers (`isLiveTraffic: false`), and budget figures are labeled indicative planning benchmarks.

---

## 2. Geographic Route Sequencing (`RoutePlannerService`)
Given an origin hub coordinate $(lat_0, lng_0)$ and a set of published destinations:
1. **Nearest-Neighbor Construction:** Starting from the selected Indian origin hub (`New Delhi`, `Mumbai`, `Bengaluru`, `Kolkata`, `Chennai`, `Guwahati`, or `Jaipur`), greedily selects the closest unvisited destination using Haversine distance.
2. **2-Opt Edge Refinement:** Runs bounded pairwise path-segment reversals (keeping origin fixed) whenever total great-circle tour length decreases, preventing unnecessary zigzagging across India.
3. **Day Allocation:** Assigns at least 1 day per destination, then distributes remaining days proportionally up to each destination's verified `suggestedDaysMax` editorial recommendation.
4. **Corridor & Pacing Safety Warnings:**
   - **High-Altitude Advisory:** Automatically injects a 48-hour acclimatization warning whenever `leh-ladakh` (3,524 m) is included.
   - **Tight Duration Check:** Warns if `totalDays < destinationCount`.
   - **Highway Fatigue Check:** Warns when a single `road_self` leg exceeds `550 km`.
   - **Daily Comfort Thresholds:** Compares total stop visit hours against pace thresholds (`relaxed: 5.5 hrs`, `balanced: 7.5 hrs`, `active: 9.5 hrs`) and flags arrival days whose estimated corridor transit exceeds 4 hours.

---

## 3. Indicative INR Budget Model (`BudgetEstimatorService`)
All estimates are computed strictly in **INR (`₹`)** and itemized across five transparent categories:

| Category | Formula Basis | Benchmark Factors (`budget` / `midrange` / `comfort`) |
|---|---|---|
| **Accommodation** | `rooms × nights × tierRate × regionalMultiplier` | ₹1,800 / ₹4,600 / ₹10,500 per double-occupancy room-night |
| **Inter-city & Local Transport** | `(totalDistanceKm × modeRate × travellers) + (localDaily × days × rooms)` | `rail_road: ₹2.6/km`, `road_self: ₹4.4/km`, `flight_assisted: ₹6.8/km` |
| **Food & Refreshments** | `travellers × days × tierFood × regionalMultiplier` | ₹650 / ₹1,400 / ₹2,800 per person-day |
| **Guides, Crafts & Entry Allowance** | `travellers × days × tierActivity` | ₹350 / ₹850 / ₹1,900 per person-day (monument fees explicitly unbooked) |
| **Weather & Buffer Reserve** | `10%` of subtotal | Covers seasonal shifts and local route detours |

- `regionalMultiplier` blends selected destinations' editorial `dailyBudgetBenchmarksInr.midrange` clamped to `[0.85, 1.25]`.
- Bilingual disclaimers (`en` and `hi`) explain assumptions and explicitly state that monument/sanctuary rates must be verified on official ASI/state portals.

---

## 4. Persistence, Sharing & Security Architecture
Safarnama operates without mandatory user accounts in Phases 3–5 using a **hybrid local-first + capability-token cloud save** design:

1. **Browser-Local Drafts (`localStorage`):** Every edit, stop addition, removal, reordering, or preset switch immediately persists to `safarnama.planner.draft.v1`.
2. **Portable JSON Export / Import:** Users can download their complete itinerary JSON and re-import it after schema validation (`UpdateTripSchema` / defensive parsing).
3. **Database Persistence (`trips`, `trip_days`, `trip_stops`, `trip_budget_items`):**
   - `POST /api/v1/trips` saves the itinerary in a single PostgreSQL transaction, generates a random URL-safe `shareSlug`, and generates a random 24-byte `ownerToken`.
   - Only the **SHA-256 hash (`ownerTokenHash`)** is persisted on the server; the plaintext `ownerToken` is returned **once** to the creator and stored alongside the local draft (`safarnama.planner.owner.<id>`).
   - `PATCH /api/v1/trips/:id` requires the `x-trip-owner-token` header and verifies it using `crypto.timingSafeEqual` against the stored SHA-256 digest (`401` if missing, `403` if mismatched).
   - `GET /api/v1/trips/shared/:shareSlug` returns a sanitized read-only `TripPlanDto` with `ownerTokenHash` strictly omitted.
