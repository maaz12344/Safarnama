# Website Benchmark & UX Research Deliverable — Safarnama

**Document Path:** `docs/research/website-benchmark.md`  
**Inspection Date:** 2026-12-29  
**Project:** Safarnama — India Tourism Discovery, Travel Planning, AR & VR Platform  
**Scope Note:** Information, discovery, and trip planning only (bookings and payments excluded).  
**Inspection Methodology & Limitations:** Live HTTP inspection (status codes, DOM headings, navigation links, meta/viewport tags, ARIA attributes, JSON-LD, hreflang structure) combined with live web-search indexing of site structures. Interactive visual rendering, mobile viewport screenshots (390px / 768px / 1440px), runtime Core Web Vitals, and live animation frame timings were **not** executed in a real headless browser in this environment; any aspect not directly observable from live HTTP/DOM responses or official documentation is marked **Not Verified** in accordance with `docs/research/WEBSITE_BENCHMARK.md` §5 and §12.

---

## A. Executive Summary

### Overall Findings
Across the seven tourism and cultural reference platforms inspected on **2026-12-29**, two distinct strengths rarely coexist in a single product:
1. **National tourism portals** (`japan.travel`, `myswitzerland.com`, `incredibleindia.gov.in`) excel at regional taxonomy, seasonal curation, and trip-framing—yet often rely on heavy JavaScript shells (`incredibleindia.gov.in` renders empty `<h1>` in initial SSR HTML) or fragment into separate booking/partner redirects.
2. **Cultural and immersive archives** (`artsandculture.google.com`, `virtualtourism.in`, `asi.nic.in`) carry authoritative heritage depth and 360°/3D media, but lack practical itinerary building, INR budget estimation, accessibility notes, and seamless English/Hindi bilingual parity.

### Best Observed Experiences
- **Japan Travel (`japan.travel/en/`)**: Clear separation between *Destinations by Region*, *Interests / Themes*, *Model Itineraries (7-day / 14-day)*, and *Practical Transit Guidance*, plus broad multi-locale `hreflang` routing.
- **Switzerland Tourism (`myswitzerland.com/en-in/`)**: Strong ARIA landmarks, structured JSON-LD metadata, seasonal framing (Summer/Autumn vs. Winter), and clear mapping of scenic routes (Grand Tour) using authoritative spatial data.
- **Google Arts & Culture (`artsandculture.google.com`)**: Contextual editorial storytelling paired with ASI-verified monuments and CyArk 3D preservation models (*Wonders of India*), keeping historical narrative front and center.
- **Virtual Tourism India (`virtualtourism.in`)**: Focused Indian monument taxonomy (`UNESCO`, `Temples`, `Forts & Palaces`, `Art & Culture`) with explicit 360° and XR demo entry points.

### Major Usability Patterns
- **Multi-axis discovery**: Users rarely search by exact city name first; leading platforms support browsing by *Region/State*, *Season*, *Interest Category*, and *Suggested Duration*.
- **Journey-framed destination pages**: Strong destination guides connect overview, "how to get there," top sights, local food, and nearby places rather than displaying isolated photo cards.
- **Explicit language selection**: ASI (`asi.nic.in`) exposes an immediate `Select Language / भाषा चुनें` control, while `japan.travel` uses locale-scoped paths and `hreflang` tags.

### Major Gaps in Existing Tourism Experiences
1. **Incomplete or uneven Hindi localization**: `incredibleindia.gov.in/hi` returned HTTP 404 during live inspection, and `virtualtourism.in` and `artsandculture.google.com` lack dedicated Hindi heritage parity across their Indian collections.
2. **Blurring 360° photos with interactive 3D / AR / VR**: Immersive portals frequently group 360° panoramas, 3D geometry, and WebXR under generic "XR/VR" labels without hardware capability detection or accessible non-3D fallbacks.
3. **Lack of transparent, non-commercial trip budgeting**: National portals rarely provide honest, itemized INR daily estimates with explicit assumptions and disclaimers without pushing users into third-party booking funnels.
4. **Inconsistent accessibility & mobility context**: Practical step-free access, ramp availability, altitude/terrain notes, and skip-navigation links (`skip_link=False` on 6 of 7 tourism sites inspected) are frequently missing.

### Opportunities for Safarnama
Safarnama can differentiate by unifying:
- **Complete 28 States + 8 Union Territories parity** from day one so lesser-known regions (Northeast, Islands, tribal/rural circuits) have the same structured schema as Rajasthan or Kerala.
- **True English & Hindi (`en` / `hi`) editorial architecture** with Devanagari-safe typography and explicit untranslated fallbacks.
- **Honest, accessible immersive media**: Clearly distinguishing *360° panorama*, *interactive WebGL 3D*, and *device-dependent WebXR/AR*, while keeping every historical fact readable in text.
- **Non-commercial INR itinerary & budget planning**: Day-wise planning grounded in verified coordinates and editorial ranges—zero booking or payment dark patterns.

---

## B. Individual Website Analysis

### 1. Japan National Tourism Organization (JNTO)
- **URL:** `https://www.japan.travel/en/` (also inspected `/en/destinations/` and `/en/destinations/kansai/kyoto/`)
- **Date Inspected:** 2026-12-29 (HTTP 200)
- **Desktop / Structure Observations:** Multi-regional edition switcher in top utility navigation (`India (English)`, `Singapore (English)`, `简体中文`, `한국어`, etc.). Clear regional and interest-driven entry points.
- **Mobile Observations:** Responsive `<meta name="viewport">` verified in HTML; layout breakpoints at 390px/768px/1440px **Not Verified** visually.
- **Homepage Analysis:** Immediately answers "where to go" (regional map/hubs), "what to do" (interests), and "how to plan" (7-day/14-day/3-week model itineraries and transit guides).
- **Destination Page Analysis (`/destinations/kansai/kyoto/`):** Structured with breadcrumb hierarchy (`Kansai > Kyoto`), introductory framing, `Planning a Trip to Japan?`, `How to Get There`, and `Recommended for You` cross-links.
- **Navigation Analysis:** Top-level separation between Destinations, Things to Do, Plan Your Trip, and regional sub-portals.
- **Search Analysis:** Search form and query endpoints present in DOM (`search=True`); live autocomplete latency **Not Verified**.
- **Map Analysis:** Regional hub navigation and transit-oriented planning pages; client-side interactive tile library not exposed in initial SSR HTML (`map_lib=False`).
- **Animation & Interaction Analysis:** **Not Verified** (requires live browser runtime).
- **Accessibility Observations:** `viewport=True`; `aria-*` attributes sparse in initial landing HTML (`aria=False` on sampled shell) and no skip-to-content link detected (`skip_link=False`).
- **Performance Observations:** Server-rendered headings and multi-region `hreflang` links present; client template placeholders (`${v.title}`) appeared in raw HTML `<h2>` tags before hydration, indicating partial client-side rendering dependency.
- **Immersive Technology Observations:** Focused on editorial photography and curated route guides rather than WebGL 3D or WebXR.
- **Strengths:** Best-in-class model itinerary templates by trip duration; practical transit/etiquette guidance; regional depth beyond Tokyo/Kyoto.
- **Weaknesses:** Heavy client-side hydration placeholders in raw markup; missing skip-link in initial markup.
- **Patterns Worth Adapting:** Regional + interest dual navigation, duration-tagged itineraries, and dedicated "How to Get There" + "Recommended Nearby" modules on destination pages.

---

### 2. Switzerland Tourism — MySwitzerland
- **URL:** `https://www.myswitzerland.com/en-in/` (also inspected `/en-in/destinations/`; `/en-in/destinations/zermatt/` returned HTTP 406 Not Acceptable to automated UA)
- **Date Inspected:** 2026-12-29 (HTTP 200 on main & destinations index)
- **Desktop / Structure Observations:** Semantic quick-navigation landmarks (`Quick navigation`, `Main menu`, `Search`, `Language, region and important links`, `Service Navigation`), JSON-LD structured data (`jsonld=True`), and `aria-*` attributes (`aria=True`).
- **Mobile Observations:** `viewport=True` confirmed; responsive touch behavior **Not Verified** visually.
- **Homepage Analysis:** Seasonal storytelling (Summer & Autumn vs. Winter) paired with curated macro-journeys (*Grand Tour of Switzerland*) and image-led destination categories (Cities, Summer holiday destinations, Ski Resorts).
- **Destination Page Analysis:** `/en-in/destinations/` organizes destinations by Cities, Holiday regions, Summer/Winter resorts, Attractions, and Nature; individual town subpage (`/zermatt/`) blocked with HTTP 406 (**Not Verified** directly).
- **Navigation Analysis:** Well-structured multi-tier navigation separating destinations, experiences, accommodations/planning, and region/language switcher.
- **Search Analysis:** Dedicated `Search` landmark present in header DOM.
- **Map Analysis:** Integrates official federal spatial data (Swisstopo) for scenic route and seasonal foliage/snow mapping per indexed site pages.
- **Animation & Interaction Analysis:** **Not Verified** visually.
- **Accessibility Observations:** Strong ARIA landmark usage and descriptive navigation headings (`Quick navigation`, `Service Navigation`), though no explicit skip-link detected in first 15 KB (`skip_link=False`).
- **Performance Observations:** Rich JSON-LD SEO markup and clean SSR headings; strict bot-filtering (406 on deep pages).
- **Immersive Technology Observations:** Primarily high-resolution editorial photography, video, and scenic route maps rather than browser 3D/AR.
- **Strengths:** Semantic navigation hierarchy, SEO JSON-LD discipline, seasonal lens, and authoritative geospatial route integration.
- **Weaknesses:** Aggressive anti-bot HTTP 406 on subpages; dense commercial partner links mixed with discovery content.
- **Patterns Worth Adapting:** Semantic landmark structure, JSON-LD structured data, seasonal travel recommendations, and curated national scenic circuits.

---

### 3. Tourism New Zealand — 100% Pure New Zealand
- **URL:** `https://www.newzealand.com/int/`
- **Date Inspected:** 2026-12-29 (**HTTP 403 Forbidden** on direct automated HTTP fetch; structure supplemented via indexed site search)
- **Desktop / Mobile / Homepage / Destination Observations:** Direct HTML/DOM inspection **Not Verified** due to WAF HTTP 403 block. Based on indexed public site pages, content is structured around North/South Island geography, experience themes (*Great Walks*, *Māori Culture*, *Food & Wine*, *Wildlife*), and practical self-drive/seasonal planning.
- **Accessibility / Performance / Animations:** **Not Verified** (blocked by HTTP 403).
- **Strengths (per indexed pages):** Experience-first storytelling that frames destinations as active journeys and seasonal possibilities (Summer/Autumn/Winter/Spring).
- **Weaknesses:** Restrictive edge WAF blocks automated accessibility/link inspection; limited multi-script localization compared to India's needs.
- **Patterns Worth Adapting:** Framing destinations around *things to experience* and *seasonal timing* rather than static monument lists.

---

### 4. Incredible India (Ministry of Tourism, Government of India)
- **URL:** `https://www.incredibleindia.gov.in/` (also inspected `/en/destinations` and `/en/rajasthan/jaipur`; `/hi` returned HTTP 404 Not Found)
- **Date Inspected:** 2026-12-29 (HTTP 200 on `/`, `/en/destinations`, `/en/rajasthan/jaipur`; HTTP 404 on `/hi`)
- **Desktop / Structure Observations:** Exposes regional groupings, all Indian States/UTs (`Andhra Pradesh`, `Arunachal Pradesh`, `Assam`, `Bihar`, etc.), `People and Culture`, `Festivals and Events`, `Experiences`, and `Travel For LiFE` sustainability framing.
- **Mobile Observations:** `viewport=True`; mobile drawer/touch targets **Not Verified** visually.
- **Homepage Analysis:** Features thematic pillars (`Colours of India`, `People and Culture`, `Festivals and Events`, `Experiences`, `Incredible India Content Hub`).
- **Destination Page Analysis (`/en/rajasthan/jaipur`):** Returns page title `Places to Visit in Jaipur | Incredible India`, but initial SSR HTML contains empty `<h1>` (`H1=[]`) and loads destination body content via client-side JavaScript bundles, while SSR `<h2>` tags expose the state directory.
- **Navigation Analysis:** Top-level separation by Destinations, Experiences, Plan Your Trip, and Content Hub.
- **Search Analysis:** Search component present (`search=True`); live query UX **Not Verified**.
- **Map Analysis:** Regional state/UT listing present; client-side map library not detected in initial HTML (`map_lib=False`).
- **Animation & Interaction Analysis:** **Not Verified** visually.
- **Accessibility Observations:** Uses `aria-*` attributes (`aria=True`), but missing `<h1>` in initial SSR HTML harms screen-reader initial document outline and SEO crawlability.
- **Performance Observations:** Heavy SPA/client-rendered shell delays meaningful heading/content paint in initial HTML.
- **Immersive Technology Observations:** Media hub focuses on photography, brochures, and video; lacks dedicated WebGL 3D/WebXR monument explorer.
- **Strengths:** Authoritative pan-India state/UT coverage, rich festival/cultural taxonomy, and sustainability initiative (`Travel For LiFE`).
- **Weaknesses:** `/hi` Hindi route returned HTTP 404; empty `<h1>` before JS execution; inconsistent depth on lesser-known districts.
- **Patterns Worth Adapting:** Comprehensive state/UT coverage, festival & cultural context, and sustainable travel guidance—while fixing SSR/initial-HTML semantics and delivering true English/Hindi parity.

---

### 5. Google Arts & Culture
- **URL:** `https://artsandculture.google.com/` and `https://artsandculture.google.com/project/wonders-of-india`
- **Date Inspected:** 2026-12-29 (HTTP 200)
- **Desktop / Structure Observations:** Client-rendered Polymer/SPA shell (`H1=[]`, `H2=[]` in raw initial HTML; `search=True`, `viewport=True`). Hosts *Wonders of India* in collaboration with ASI and Open Heritage (CyArk 3D models + Street View).
- **Mobile Observations:** `viewport=True`; mobile exhibition touch UX **Not Verified** visually.
- **Homepage & Destination/Exhibit Analysis:** Organizes heritage into curated thematic exhibitions, monument timelines, high-resolution zoomable imagery, Street View 360° walks (Taj Mahal, Ajanta, Ellora, Hampi, Konark, Nalanda), and 3D heritage scans (Gateway of India).
- **Navigation & Search Analysis:** Global search across artworks, places, historical eras, and partner institutions.
- **Map & Immersive Technology Observations:** Integrates 360° Street View panoramas and CyArk 3D preservation scans as distinct media formats alongside editorial stories.
- **Accessibility & Performance Observations:** Heavy client-side JS shell without initial SSR headings (`H1=[]`, `skip_link=False` in raw shell); runtime screen-reader support **Not Verified**.
- **Strengths:** Unmatched cultural storytelling, institutional source attribution (ASI, CyArk, museums), and clear pairing of narrative text with interactive 360°/3D artifacts.
- **Weaknesses:** Not a trip-planning platform (no itineraries, transport, budgets, or seasonal travel info); requires heavy bandwidth for ultra-high-res zoomable media.
- **Patterns Worth Adapting:** Architectural storytelling, institutional provenance/licensing attribution, figure captions, and keeping narrative history readable independently of 3D viewers.

---

### 6. Virtual Tourism India
- **URL:** `https://www.virtualtourism.in/` (`/destinations` subpage returned HTTP 403 Forbidden)
- **Date Inspected:** 2026-12-29 (HTTP 200 on `/`)
- **Desktop / Structure Observations:** Clear hero `<h1>` (`Experience India's Heritage in Extended Reality (XR)`), semantic `<h2>` sections (`The Ultimate 360 Experience of Indian Heritage`, `Explore by Category`, `Featured Destinations`, `How It Works`), JSON-LD metadata (`jsonld=True`), and `aria-*` attributes (`aria=True`).
- **Mobile Observations:** `viewport=True`; mobile gyroscope/touch controls **Not Verified** visually.
- **Homepage Analysis:** Directly pitches immersive monument viewing with CTAs (`EXPLORE DESTINATIONS`, `WATCH XR DEMO`, `Start Exploring`) and heritage categories (`UNESCO`, `Temples`, `Forts & Palaces`, `Art & Culture`, featuring sites like `Meenakshi Amman Temple`).
- **Destination Page Analysis:** `/destinations` returned HTTP 403 (**Not Verified**).
- **Navigation & Search Analysis:** Compact 4-item header (`Home`, `Destinations`, `About`, `Contact`); **no site search** detected in homepage HTML (`search=False`).
- **Map & Accessibility Observations:** No interactive map library detected (`map_lib=False`); `skip_link=False`.
- **Immersive Technology Observations:** Focuses on 360° monument tours and XR demos, though landing copy blends "360 Experience" and "Extended Reality (XR)" closely together.
- **Strengths:** Clean section rhythm (`Category` → `Featured` → `How It Works`), explicit India heritage focus, and JSON-LD markup.
- **Weaknesses:** Missing search bar, missing Hindi localization, 403 on `/destinations` to automated fetch, and conflation of 360° panoramas with broader XR terminology.
- **Patterns Worth Adapting:** Clear "How It Works" capability explanation and heritage category filtering—while enforcing stricter terminology distinguishing 360° panoramas from interactive 3D and WebXR.

---

### 7. Archaeological Survey of India (ASI)
- **URL:** `https://asi.nic.in/`
- **Date Inspected:** 2026-12-29 (HTTP 200)
- **Desktop / Structure Observations:** Government institutional portal with explicit bilingual selector (`Select Language` / `भाषा चुनें`), `Home` / `होम`, `Who Is Who`, `RTI`, `FAQ's`, `Sitemap`, `About Us`, `History`, `Organisation`, `Archive`, and `Image Gallery`.
- **Mobile Observations:** `viewport=True`; responsive table/menu behavior **Not Verified** visually.
- **Homepage & Content Analysis:** Serves as the authoritative national record for protected monuments, excavation archives, conservation circulars, and official ticketing links (`asi.paygov.org.in` / ONDC). Initial HTML lacked an `<h1>` tag (`H1=[]`) and embedded whitespace tabs in menu labels.
- **Navigation & Search Analysis:** Hierarchical institutional menu focused on administration and records rather than traveller discovery; no prominent discovery search in initial homepage shell (`search=False`).
- **Accessibility & Performance Observations:** Includes `aria-*` attributes (`aria=True`) and `भाषा चुनें` Hindi switcher, but lacks `<h1>` and skip-link in top HTML (`skip_link=False`).
- **Immersive Technology Observations:** Standard image gallery and archival records; separate Ministry of Culture portal (`culture.gov.in`) hosts 360° monument views.
- **Strengths:** Authoritative primary source for monument dates, protection status, and official visitor rules; explicit English/Hindi toggle.
- **Weaknesses:** Bureaucratic navigation unsuitable for trip planning; poor semantic heading hierarchy (`H1=[]`).
- **Patterns Worth Adapting:** Authoritative provenance and verification dates (`Source: ASI`), and prominent English/Hindi toggle—wrapped in modern editorial UX.

---

### 8. Technical References for AR, 3D & VR (Inspected 2026-12-29)

| Reference | URL | Live Status | Key Technical Takeaways for Safarnama |
|---|---|---|---|
| **Google `<model-viewer>`** | `https://modelviewer.dev/` | HTTP 200 | Declarative web component for `.glb`/`.gltf` models with built-in orbit controls, progressive poster loading, and device-dependent AR handoff (`ar-modes="webxr scene-viewer quick-look"`). Requires explicit non-AR 3D fallback for unsupported browsers/desktops. |
| **WebXR Device API (MDN)** | `https://developer.mozilla.org/en-US/docs/Web/API/WebXR_Device_API` | HTTP 200 | Provides `navigator.xr.isSessionSupported('immersive-vr' \| 'immersive-ar')` capability checks before showing VR/AR buttons. Requires HTTPS, user gesture, and camera/headset permissions; must gracefully degrade when unavailable. |
| **Three.js** | `https://threejs.org/docs/` | HTTP 200 | Real-time WebGL 3D scene engine (`r172`–`r188`) suited for interactive architectural studies, lighting controls, hotspot markers, and procedural or glTF monument scenes without requiring headset hardware. |

---

## C. Comparative Scorecard

Ratings use the 1–5 scale defined in `WEBSITE_BENCHMARK.md` §5 (`1 = Poor/Missing`, `2 = Basic`, `3 = Good`, `4 = Very Good`, `5 = Excellent`). Any dimension requiring live browser rendering, device execution, or blocked behind HTTP 403/406 is marked **Not Verified** rather than guessed.

| Evaluation Area | Japan Travel | MySwitzerland | New Zealand | Incredible India | Google Arts & Culture | Virtual Tourism India | ASI (`asi.nic.in`) |
|---|---|---|---|---|---|---|---|
| **Visual design** | Not Verified | Not Verified | Not Verified | Not Verified | Not Verified | Not Verified | Not Verified |
| **Homepage** | 4 | 4 | Not Verified | 3 | 3 | 4 | 2 |
| **Navigation** | 4 | 5 | Not Verified | 3 | 3 | 3 | 2 |
| **Search** | 4 | 4 | Not Verified | 3 | 4 | 1 (Missing) | 1 (Missing) |
| **Destination pages** | 4 | Not Verified (406) | Not Verified (403) | 3 | 4 | Not Verified (403) | 2 |
| **Storytelling** | 4 | 4 | Not Verified | 3 | 5 | 3 | 2 |
| **Maps** | 3 | 4 | Not Verified | 2 | 3 | 1 | 1 |
| **Itinerary** | 5 | 4 | Not Verified | 2 | 1 (Missing) | 1 (Missing) | 1 (Missing) |
| **Mobile UX** | Not Verified | Not Verified | Not Verified | Not Verified | Not Verified | Not Verified | Not Verified |
| **Animations** | Not Verified | Not Verified | Not Verified | Not Verified | Not Verified | Not Verified | Not Verified |
| **Accessibility** | 2 | 3 | Not Verified | 2 | 2 | 2 | 2 |
| **Performance** | 3 | 4 | Not Verified | 2 | 2 | 3 | 3 |
| **Localization** | 5 | 5 | Not Verified | 2 (`/hi` 404) | 3 | 1 (EN only) | 4 |
| **Immersive technology** | 1 | 2 | Not Verified | 2 | 5 | 4 | 1 |

---

## D. Product Design Decisions

### What We Should Adopt
1. **Multi-axis discovery** (`Japan Travel` + `MySwitzerland`): Browse by State/UT, Geographical Region, Season, and Tourism Category—not solely by keyword search.
2. **Journey-oriented destination monographs** (`Japan Travel` + `Google Arts & Culture`): Combine historical context, architecture, cuisine, festivals, transit ("Getting There"), accessibility, and nearby links in one cohesive page.
3. **Authoritative provenance** (`ASI` + `Google Arts & Culture`): Display explicit editorial source references and last-verified dates on every destination profile.
4. **Honest bilingual architecture** (`ASI` + `Japan Travel` `hreflang`): Make English (`en`) and Hindi (`hi`) first-class structured locales across navigation, metadata, and prose.

### What We Should Avoid
1. **Empty initial document shells (`H1=[]`)** observed on `incredibleindia.gov.in` and `artsandculture.google.com`: Always render semantic `<h1>` and readable primary content immediately.
2. **Broken or incomplete Hindi routes** (`/hi` 404 on `incredibleindia.gov.in`): Never ship a language switcher that leads to missing pages; explicitly mark untranslated fields when a translation is pending.
3. **Commercial booking clutter**: Avoid mixing affiliate hotel/flight/ticket widgets into editorial discovery pages.
4. **Conflating 360° photos with AR/VR**: Never market a flat 360° panorama or basic WebGL viewer as full room-scale VR or GPS-anchored AR.

### What We Should Improve & How Safarnama Differentiates
- **Equal structural coverage for all 28 States and 8 Union Territories**: Every state and UT appears in the core atlas from launch, preventing Northeast, Central, and Island territories from becoming second-class citizens.
- **Integrated, non-commercial INR Trip Planner & Budget Estimator**: Bridges the gap between inspiration (*Google Arts & Culture*) and practical day-by-day planning with transparent per-person INR estimates and clear assumptions.
- **Accessible-first 3D & AR degradation**: Every WebGL 3D study or future AR view pairs with keyboard/pointer controls, lighting toggles, and full textual architectural annotations so no user is excluded by device limits or low bandwidth.

---

## E. Original Design Direction

### 1. Visual Design Principles
- **Identity:** Archival editorial Indian travel atlas—authoritative like a museum monograph, warm and inviting like a contemporary travel publication, free of decorative clichés or generic SaaS dashboard boxes.
- **Color System (60-30-10):**
  - *60% Neutral Canvas:* Archival Warm Paper (`#FBF9F5`) with high-contrast Antique Charcoal ink (`#1C1917`).
  - *30% Structural Surfaces:* Warm Limestone (`#F3EFE7`) and subtle Muted Parchment hairlines (`#E4DDD0` / `#D6CEBE`).
  - *10% Curatorial Accents:* Terracotta (`#9A3412`) for primary discovery/planning actions and Deep Lapis (`#1E3A8A`) for geospatial & 3D study indicators.
- **Typography (2+1 Bilingual System):**
  - *Display Serif:* `Cormorant Garamond` paired with `Noto Sans Devanagari` for dignified bilingual headings.
  - *Body & UI:* `Plus Jakarta Sans` paired with `Noto Sans Devanagari` (1.6–1.75 line-height, 65–75ch reading measure for long-form history and culture).
  - *Data & Coordinates:* `IBM Plex Mono` with `tabular-nums` for coordinates, suggested durations, and INR budget tables.
- **Metadata Restraint:** No pill-badge sandwiches; metadata (region, season, category tags, verification dates) renders as clean unboxed typography separated by `·`.

### 2. Navigation Structure (Top Bar Contract)
Single-row, three-zone header across desktop and mobile:
- **Brand Zone:** `Safarnama` / `सफ़रनामा` single-line wordmark.
- **Primary Navigation (4 single-line links):** `Discover`, `States & UTs`, `Trip Planner`, `Virtual 3D` (plus mobile menu drawer below `768px`).
- **Primary Action:** Bilingual `हिन्दी` / `English` locale switch preserving active view state.

### 3. Homepage Architecture
Designed in disciplined alternating editorial bands (avoiding above-the-fold overcrowding):
1. **Split Editorial Hero:** Left column establishes purpose, primary CTA (*Explore Destinations*), and secondary CTA (*Open Trip Planner*); right column anchors a single full-bleed featured destination monograph card with contrast scrim.
2. **4-Column Coverage Strip:** Clean hairline-divided metrics directly beneath the hero (`28 Indian States`, `8 Union Territories`, `14 Tourism Themes`, `Information Only · No Bookings`).
3. **Search & Multi-Axis Filter Bar:** Keyword search across English/Hindi names, districts, cuisine, and heritage + Region dropdown + Tourism Category filter + reset state.
4. **Curated Destination Atlas Grid:** Balanced 3-column grid of destination cards leading with location kicker, display title, concise tagline, unboxed category list, indicative daily INR benchmark, and direct `Read Guide` / `Add to Trip` / `3D` actions.

### 4. Destination Page Architecture (Modular Monograph)
Adapts cleanly to heritage, nature, coastal, or mountain destinations via a 70/30 editorial layout:
- **Top Action Strip:** `Back to Atlas`, optional `Interactive 3D` link (only where a 3D study exists), and `Add Destination to Itinerary`.
- **Title & Classification Header:** State & district kicker, balanced `<h1>`, editorial tagline, and unboxed category list.
- **Hero Media & Figure Caption:** 16:9 / 4:3 framed image with measured fallback container and italic archival figure caption.
- **Main Reading Column (65–75ch):**
  - *Overview & Context* (with editorial drop cap)
  - *History & Architectural Heritage* (modular—can emphasize ecology/geology for wildlife/beach destinations)
  - *Culture, Customs & Festivals*
  - *Regional Cuisine & Dishes*
  - *Key Attractions & Monuments* (numbered list with era/type, duration, and attraction-level accessibility notes)
- **Operational & Governance Sidebar (30%):**
  - *Indicative Daily Budget (INR)* across Budget / Mid-Range / Comfort tiers with explicit scope disclaimer
  - *Getting There & Local Transit*
  - *Accessibility & Mobility Notes*
  - *Travel & Safety Guidance*
  - *Editorial Source & Verification Date*

### 5. Map, Trip Planner & Immersive Principles
- **States & Geographic Explorer:** Full directory of all 28 States + 8 UTs paired with an interactive coordinate graticule plot and Haversine great-circle distance calculator.
- **Trip Planner & INR Estimator:** Day-by-day itinerary editor with activity reordering, traveller count, travel tier, and itemized INR breakdown (Stay 35%, Transport 25%, Food 20%, Attractions 10%, Contingency 10%) plus explicit non-booking disclaimer.
- **Virtual 3D & Future AR:** Strict experience taxonomy distinguishing *360° Panoramas*, *Interactive WebGL 3D* (Three.js with Dawn/Midday/Dusk solar lighting and architectural hotspots), and *WebXR / AR*; `prefers-reduced-motion` honored globally.

### 6. Mobile-First Behavior
- Touch targets $\ge 44\text{px}$, collapsible single-row mobile navigation keeping sticky header well under 15% viewport height, single-column reading stack at `390px`, and responsive 2-column grid at `768px`.

---

## F. Open Questions Requiring Project Owner Confirmation

Before locking Phase 1+ backend architecture, production data pipelines, and third-party vendor contracts, the following decisions from `MASTER_PROMPT.md` Phase 0 remain open:
1. **User Accounts & Persistence:** Should trip plans remain anonymous/browser-local at launch, or should optional user accounts be introduced for cross-device saved itineraries?
2. **Map & Routing Provider:** Which commercial or open map tile/routing provider (e.g., Mapbox GL JS, MapLibre + OpenStreetMap/OSM India tiles, or Google Maps Platform) is approved for production usage and licensing?
3. **Media Storage & Licensing:** Which S3-compatible object storage/CDN (AWS S3 or Cloudflare R2) and photographic/3D asset licensing workflow (ASI/Wikimedia Commons CC-BY-SA vs. commissioned assets) will govern production media?
4. **AI Travel Assistant Scope & Budget:** Which backend LLM provider, rate-limit budget, and retrieval-grounding policy will govern Phase 6?
5. **AR Pilot Sites & Device Matrix:** Which 2–3 initial monuments are approved for Phase 8 smartphone AR testing, and is native ARCore/ARKit deferred past the web MVP?
6. **Editorial Governance:** Who acts as named reviewer for Hindi translations and historical/safety verification before content moves from `in review` to `published`?
