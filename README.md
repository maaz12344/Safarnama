# India Tourism Discovery, Travel Planning, AR & VR Platform

A bilingual (English and Hindi) tourism discovery and travel-planning platform focused on India. The product is intended to cover all 28 states and 8 union territories and combine destination information, heritage and culture, local food, maps, trip planning, budget estimation, immersive virtual exploration and smartphone augmented-reality experiences.

> **Product scope:** Discovery, information and trip planning. Booking and payment functionality are not part of the approved initial scope.

---

## Table of contents

- [1. Product overview](#1-product-overview)
- [2. Product objectives](#2-product-objectives)
- [3. Target users](#3-target-users)
- [4. Tourism coverage](#4-tourism-coverage)
- [5. Core modules](#5-core-modules)
- [6. Technology stack](#6-technology-stack)
- [7. High-level architecture](#7-high-level-architecture)
- [8. Repository structure](#8-repository-structure)
- [9. Implementation phases](#9-implementation-phases)
- [10. Data and content principles](#10-data-and-content-principles)
- [11. AR and VR strategy](#11-ar-and-vr-strategy)
- [12. Local development setup](#12-local-development-setup)
- [13. Environment variables](#13-environment-variables)
- [14. Development commands](#14-development-commands)
- [15. API conventions](#15-api-conventions)
- [16. Testing and quality](#16-testing-and-quality)
- [17. Security and privacy](#17-security-and-privacy)
- [18. Documentation and project governance](#18-documentation-and-project-governance)
- [19. Scope exclusions and open decisions](#19-scope-exclusions-and-open-decisions)

---

## 1. Product overview

The platform is designed to help people discover and understand India, plan trips and explore selected destinations remotely.

It should bring together:

- Destination guides.
- Tourist attractions and points of interest.
- Indian history and heritage.
- Local culture, festivals and traditions.
- Regional food and culinary guides.
- Transportation and practical travel information.
- Travel budget estimation.
- Day-wise itinerary planning.
- Interactive maps and nearby discovery.
- AI-assisted discovery and planning.
- Virtual destination exploration using 360-degree media and interactive 3D.
- Smartphone AR experiences with historical reconstructions.

The platform must not be treated as a conventional travel blog or a booking marketplace. Trustworthy content, useful planning tools and immersive exploration are the product's differentiators.

## 2. Product objectives

1. Provide structured tourism information for all Indian states and union territories.
2. Make destination, attraction, history, culture and food information easy to discover.
3. Support English and Hindi throughout the product architecture.
4. Help users create practical itineraries and estimate trip expenses.
5. Use maps and geospatial search to connect nearby attractions and experiences.
6. Allow users to explore selected destinations through virtual 3D/360-degree experiences.
7. Provide historically reviewed AR reconstructions at supported locations and on compatible devices.
8. Maintain editorial control, source attribution and media licensing.
9. Build a modular architecture that can grow without premature microservices complexity.

## 3. Target users

- Domestic Indian travellers.
- Families and groups.
- Solo travellers and backpackers.
- Heritage and history enthusiasts.
- Religious and spiritual tourists.
- Adventure, wildlife and nature travellers.
- Food and culture explorers.
- International visitors researching India.
- People who want to preview destinations virtually.
- People who need accessible alternatives to physical or immersive experiences.

## 4. Tourism coverage

### States

Andhra Pradesh, Arunachal Pradesh, Assam, Bihar, Chhattisgarh, Goa, Gujarat, Haryana, Himachal Pradesh, Jharkhand, Karnataka, Kerala, Madhya Pradesh, Maharashtra, Manipur, Meghalaya, Mizoram, Nagaland, Odisha, Punjab, Rajasthan, Sikkim, Tamil Nadu, Telangana, Tripura, Uttar Pradesh, Uttarakhand and West Bengal.

### Union territories

Andaman and Nicobar Islands, Chandigarh, Dadra and Nagar Haveli and Daman and Diu, Delhi, Jammu and Kashmir, Ladakh, Lakshadweep and Puducherry.

Administrative names and boundaries must be validated against current official references before seeding production data.

### Tourism categories

- Historical and heritage.
- Religious and spiritual.
- Adventure.
- Wildlife and nature.
- Eco-tourism.
- Beach and coastal.
- Mountain and hill.
- Cultural and festivals.
- Food and culinary.
- Rural and village.
- Art, craft and shopping.
- Wellness.
- Museums and education.
- Family-friendly experiences.

## 5. Core modules

| Module | Responsibilities |
|---|---|
| Destination discovery | Browse, search, filter and explore destinations |
| Destination information | Overview, practical details, history, culture and media |
| Attractions | Attraction details, location, visit information and related places |
| History and heritage | Historical periods, events, stories and reconstructions |
| Culture and festivals | Traditions, customs, etiquette and festival information |
| Food guides | Regional dishes, cuisines, food context and dietary notes |
| Maps and nearby discovery | Geospatial search, maps, distances and route estimates |
| Trip planner | Multi-day itinerary creation and editing |
| Budget estimator | Estimated costs with assumptions and dates |
| AI assistant | Grounded discovery and itinerary assistance |
| Virtual explorer | 360-degree and interactive 3D experiences |
| AR explorer | Supported smartphone AR and historical reconstruction |
| Admin and CMS | Content, media, review, publishing and user administration |

## 6. Technology stack

The following is the proposed baseline. Pin compatible versions during project initialization and document any changes.

### Frontend

- Next.js App Router.
- React.
- TypeScript.
- Tailwind CSS.
- Radix UI / shadcn/ui.
- Motion for React for selected transitions.
- Three.js and React Three Fiber for 3D.
- `model-viewer` for supported 3D/AR presentation.
- Mapbox GL JS or another approved map provider.

### Backend

- Node.js.
- NestJS.
- Fastify adapter.
- TypeScript.
- REST API.
- OpenAPI/Swagger.
- Consistent request validation.

### Database and data

- PostgreSQL.
- PostGIS.
- Prisma or Drizzle (select one after evaluation).
- Redis for caching and queue infrastructure when needed.
- BullMQ for background jobs when needed.
- pgvector if semantic search is approved and justified.

### Media and infrastructure

- S3-compatible object storage (AWS S3 or Cloudflare R2, subject to decision).
- Docker and Docker Compose.
- CDN for public media and 3D assets.
- CI pipeline for lint, type-check, tests and build.
- Centralized logs, error monitoring and metrics.

### AI

- Approved LLM provider accessed only from the backend.
- Retrieval-grounded answers based on reviewed platform content.
- Structured output validation.
- Rate limits, quotas and cost monitoring.

### AR/VR

- Three.js / React Three Fiber for web 3D.
- 360-degree image and video viewers.
- WebXR where supported.
- `model-viewer` for supported AR handoff.
- Evaluate ARCore and ARKit/native options for advanced location-anchored experiences.

## 7. High-level architecture

```text
                    Web / Mobile Browser
                            |
                     Next.js Frontend
                            |
                      API Client Layer
                            |
                  NestJS API (Fastify)
                            |
       +--------------------+--------------------+
       |                    |                    |
  Domain Modules       Provider Adapters    Background Jobs
       |                    |                    |
       |             Maps / Routing / AI      Redis / BullMQ
       |
  PostgreSQL + PostGIS
       |
  Object Storage / CDN
  (images, videos, GLB, 360 media)
```

### Architecture principles

- Begin with a modular monolith.
- Keep frontend rendering and backend business logic separate.
- Use domain modules and clear service boundaries.
- Keep third-party providers behind adapters.
- Use PostgreSQL as the canonical structured data store.
- Store media binaries in object storage, not in database rows.
- Use background jobs for long-running media, AI and processing tasks.
- Introduce microservices only when scale or independent deployment requirements justify them.

## 8. Repository structure

The following is the target structure. Adjust it to the actual repository after inspection; do not overwrite an existing project blindly.

```text
india-tourism-platform/
├── apps/
│   ├── web/                         # Next.js frontend
│   │   ├── app/
│   │   │   ├── [locale]/
│   │   │   ├── admin/
│   │   │   └── api/                 # Only if a Next.js route is genuinely needed
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── public/
│   │
│   └── api/                         # NestJS backend
│       └── src/
│           ├── auth/
│           ├── users/
│           ├── geography/
│           ├── destinations/
│           ├── attractions/
│           ├── history/
│           ├── culture/
│           ├── food/
│           ├── media/
│           ├── content-sources/
│           ├── maps/
│           ├── trips/
│           ├── budgets/
│           ├── ai/
│           ├── virtual-experiences/
│           ├── ar-experiences/
│           └── admin/
│
├── packages/
│   ├── shared-types/
│   ├── validation/
│   ├── api-client/
│   └── ui/
│
├── infrastructure/
│   ├── docker/
│   ├── database/
│   └── deployment/
│
├── docs/
│   ├── product/
│   ├── architecture/
│   ├── adr/
│   ├── api/
│   └── research/
│
├── MASTER_PROMPT.md
├── README.md
├── .env.example
├── docker-compose.yml
├── pnpm-workspace.yaml
└── package.json
```

## 9. Implementation phases

The full product is the target. Implementation must proceed through controlled phases with a working increment at the end of each phase.

| Phase | Focus | Main outcome |
|---|---|---|
| 0 | Product discovery and technical validation | Approved PRD, architecture, provider and AR/VR feasibility decisions |
| 1 | Repository and engineering foundation | Working Next.js, NestJS, database, CI and design system |
| 2 | Data model and CMS | Geography, bilingual content, destinations, attractions and editorial workflow |
| 3 | Public discovery | Homepage, destination pages, attraction pages, search and filters |
| 4 | Maps and location | Maps, nearby discovery, route and distance estimates |
| 5 | Trip planning | Itinerary builder and budget estimator |
| 6 | AI assistance | Grounded discovery and itinerary assistance |
| 7 | Virtual exploration | 360-degree media, interactive 3D and compatible immersive VR |
| 8 | Smartphone AR | Validated historical reconstruction experiences |
| 9 | Production readiness | Security, accessibility, performance, monitoring and release |

See `MASTER_PROMPT.md` for detailed tasks, deliverables, exit criteria and working rules for every phase.

## 10. Data and content principles

Tourism information must be trustworthy and maintainable.

- Prefer official tourism departments, government authorities, ASI, museums, protected-area authorities and other authoritative sources.
- Record source title, publisher, URL, access date and editorial notes.
- Record content reviewer and last verification date.
- Distinguish verified facts, editorial descriptions, user-generated content and estimates.
- Do not fabricate prices, opening hours, transport schedules, safety guidance or historical facts.
- Do not publish protected images, videos, text or 3D assets without appropriate rights.
- Store media license, creator, attribution and permitted-use metadata.
- Historical reconstructions must be labeled as reconstructions and reviewed for historical accuracy.
- Keep English and Hindi translations as separate locale-specific content.
- Do not publish unreviewed machine translations for sensitive cultural or historical content.

## 11. AR and VR strategy

### Virtual exploration

Support distinct experience formats:

1. 360-degree photo panoramas.
2. 360-degree videos.
3. Interactive 3D scenes.
4. Optional WebXR immersive VR on compatible browsers and headsets.

A 360-degree panorama must not be described as a fully navigable 3D environment. Provide standard controls for mobile and desktop and a fallback when immersive mode is unavailable.

### Augmented reality

AR experiences may include:
- Smartphone camera-based model placement.
- Historical reconstruction overlays.
- Contextual labels and hotspots.
- Historical timelines and narration.
- Location-aware experiences at validated sites.

AR support depends on the device, browser, operating system, tracking method and location. The application must detect capabilities and provide a non-AR fallback. Never claim precise real-world alignment without testing it at the relevant site.

## 12. Local development setup

> These commands are a proposed setup. Final commands must be aligned with the actual package scripts created in Phase 1.

### Prerequisites

- Git.
- Node.js LTS version compatible with the selected Next.js and NestJS versions.
- pnpm.
- Docker Desktop or Docker Engine with Compose.
- Access to a PostgreSQL/PostGIS development database, locally through Docker or an approved hosted service.

### Clone and install

```bash
git clone <repository-url>
cd india-tourism-platform

corepack enable
pnpm install
```

### Configure environment

```bash
cp .env.example .env
```

Fill in the local database and any approved provider credentials. Never commit `.env`.

### Start local infrastructure

```bash
docker compose up -d
```

### Apply migrations and seed development data

Use the actual database scripts defined by the selected ORM and migration tooling. Example script names may be:

```bash
pnpm db:migrate
pnpm db:seed
```

Do not assume these scripts exist until they are implemented in the repository.

### Start applications

The eventual workspace may expose commands similar to:

```bash
pnpm dev
```

or separate frontend and backend commands. Confirm actual scripts in the root `package.json`.

## 13. Environment variables

Maintain `.env.example` with variable names and safe placeholders only. Validate required variables at application startup.

Potential variables, subject to provider decisions:

```dotenv
# Application
NODE_ENV=development
APP_URL=http://localhost:3000
API_URL=http://localhost:4000
DEFAULT_LOCALE=en
SUPPORTED_LOCALES=en,hi

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/india_tourism

# Redis (only if enabled)
REDIS_URL=redis://localhost:6379

# Authentication
AUTH_SECRET=replace-with-a-long-random-secret
# Add provider-specific OAuth variables only after provider selection.

# Maps
MAP_PROVIDER=
MAP_PUBLIC_TOKEN=
MAP_SERVER_TOKEN=

# Media storage
STORAGE_PROVIDER=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_ENDPOINT=

# AI (only if enabled)
AI_PROVIDER=
AI_API_KEY=
AI_MODEL=

# Observability
LOG_LEVEL=debug
```

Important:
- Never commit real credentials.
- Never expose server-side secrets using `NEXT_PUBLIC_`.
- Keep separate development, test, staging and production credentials.
- Use a managed secret store in production.
- Remove variables for providers that are not selected.

## 14. Development commands

The following are expected command categories. Add and document the exact scripts during Phase 1.

| Command | Purpose |
|---|---|
| `pnpm dev` | Run local development applications |
| `pnpm build` | Build workspace applications |
| `pnpm lint` | Run lint checks |
| `pnpm typecheck` | Run TypeScript checks |
| `pnpm test` | Run unit tests |
| `pnpm test:e2e` | Run end-to-end tests |
| `pnpm db:migrate` | Apply database migrations |
| `pnpm db:seed` | Seed development/reference data |

Do not document a command as available until it exists in `package.json`.

## 15. API conventions

- Use a versioned API base path such as `/api/v1`.
- Use REST resource conventions and appropriate HTTP methods.
- Validate all incoming data.
- Apply authentication and authorization server-side.
- Use pagination and bounded result sizes.
- Define consistent success and error response formats.
- Publish OpenAPI/Swagger documentation.
- Avoid leaking internal exceptions or provider credentials.
- Normalize provider responses into internal DTOs.
- Add idempotency protection for operations that may be retried and duplicated.

Potential resource groups:
- `/states`
- `/destinations`
- `/attractions`
- `/categories`
- `/history`
- `/culture`
- `/food-guides`
- `/maps`
- `/trips`
- `/budgets`
- `/ai`
- `/virtual-experiences`
- `/ar-experiences`
- `/admin`

## 16. Testing and quality

### Unit tests
Test domain logic such as budget calculations, itinerary rules, permission checks, publication workflow and locale behavior.

### Integration tests
Test API/database integration, authorization, content workflows, media metadata and provider adapters.

### End-to-end tests
Test core journeys:
- Discover a destination.
- Switch English and Hindi.
- Open an attraction.
- Find nearby places.
- Create and edit a trip.
- Calculate a budget.
- Open a virtual experience.
- Handle denied location and camera permissions.
- Create, review and publish content as an authorized admin.

### Quality gates
Before merging or releasing:
- Lint passes.
- Type-check passes.
- Relevant tests pass.
- Production build passes.
- No secrets are exposed.
- Accessibility and responsive behavior are reviewed.
- Known limitations are documented.

AR and VR must be tested on real supported devices. A unit test alone does not prove immersive functionality.

## 17. Security and privacy

- Use server-side authorization for admin and protected operations.
- Store secrets securely and keep them out of source control.
- Validate and constrain file uploads.
- Apply rate limits to authentication, search and AI endpoints.
- Use secure session and cookie settings.
- Do not log passwords, tokens or sensitive personal data.
- Request location only when needed and explain why.
- Provide manual location entry when location permission is declined.
- Minimize retention of precise location data.
- Define data deletion and retention policies.
- Use privacy-conscious analytics.
- Make AR/VR optional; all essential information must remain available without camera or headset access.

## 18. Documentation and project governance

Keep these documents updated:

| Document | Purpose |
|---|---|
| `MASTER_PROMPT.md` | Product constitution and phased AI/development instructions |
| `README.md` | Setup, architecture, modules and project reference |
| `docs/product/PRD.md` | Approved product requirements |
| `docs/architecture/TAD.md` | Technical architecture |
| `docs/architecture/ERD.md` | Database entity relationships |
| `docs/architecture/API.md` | API conventions and endpoint catalogue |
| `docs/adr/` | Architecture decision records |
| `docs/research/` | Provider research, licensing and AR/VR feasibility |
| `CHANGELOG.md` | Notable project changes |

At the end of each phase, update the phase status, tests, known limitations and next dependencies.

## 19. Scope exclusions and open decisions

### Explicitly excluded from the initial approved scope

- Booking and payment processing.
- Hotel, flight, train, bus and tour checkout.
- Guaranteed live availability or prices without an approved live provider.
- Universal AR/VR compatibility claims.

### Decisions to confirm during Phase 0

- Authentication approach and whether account creation is required at launch.
- Map and routing provider, pricing and attribution requirements.
- Media storage and CDN provider.
- AI provider, model, usage budget and data policy.
- Exact hosting/cloud provider and deployment region.
- Initial pilot destinations and content volume.
- Editorial team, content sourcing and review responsibilities.
- Whether public reviews, ratings and user-submitted content are included.
- Whether trip sharing/export is required at launch.
- Supported AR devices, browsers and initial pilot sites.
- Whether advanced native AR apps are within the first release or a later release.

---

## Project status

**Current status:** Product definition and architecture planning.

**Next recommended activity:** Complete Phase 0 — product discovery, requirements and technical validation. Do not start implementing all product modules until the key architecture, provider, content and device-support decisions are recorded.

For detailed implementation behavior, phase deliverables, acceptance criteria and AI coding-agent rules, always refer to `MASTER_PROMPT.md`.
