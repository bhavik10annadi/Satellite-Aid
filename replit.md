# Overview

SAT-COM is a disaster response command center application. It provides a mission-control style dashboard for tracking incidents (fires, floods, earthquakes, storms), managing response resources (vehicles, personnel, supplies), and visualizing them on an interactive map. The app has a dark sci-fi themed UI with real-time data polling and satellite event tracking capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
- **Framework**: React 18 with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query with 5-second polling intervals for near real-time updates
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (dark sci-fi color palette)
- **Maps**: Leaflet + react-leaflet with CartoDB Dark Matter tiles
- **Forms**: react-hook-form with Zod validation via @hookform/resolvers
- **Icons**: lucide-react
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Key Pages
- `/` — Command Center dashboard with map, metrics, and incident list
- `/incidents` — Incident log table view
- `/resources` — Resource management with card layout

## Backend
- **Runtime**: Node.js with Express 5
- **Language**: TypeScript, executed via tsx
- **API Pattern**: RESTful JSON API under `/api/` prefix
- **Build**: esbuild for server, Vite for client. Production output goes to `dist/`

### API Endpoints
- `GET/POST /api/incidents` — List and create incidents
- `GET/PATCH /api/incidents/:id` — Get and update single incident
- `GET/POST /api/resources` — List and create resources
- `PATCH /api/resources/:id` — Update resource
- `GET /api/satellite-events` — List satellite events
- `POST /api/satellite-events` — Upsert satellite event

## Shared Code (`shared/`)
- **schema.ts**: Drizzle ORM table definitions and Zod insert schemas (source of truth for types)
- **routes.ts**: API route contract definitions with Zod schemas for request/response validation

## Database
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-validation bridging
- **Connection**: `node-postgres` (pg) Pool, configured via `DATABASE_URL` environment variable
- **Migrations**: Drizzle Kit with `db:push` command for schema sync
- **Storage Layer**: `DatabaseStorage` class in `server/storage.ts` implements `IStorage` interface, providing a clean abstraction over database operations

### Database Tables
1. **incidents** — id, title, description, type (fire/flood/earthquake/storm), severity (low/medium/high/critical), lat/lng coordinates, status (active/resolved/monitoring), createdAt
2. **resources** — id, name, type (vehicle/personnel/supplies/satellite_feed), status (available/deployed/maintenance), lat/lng coordinates, assignedIncidentId
3. **satellite_events** — id, nasaId, title, type, lat/lng, date, description

## Dev vs Production
- **Development**: Vite dev server with HMR proxied through Express, uses `tsx` to run TypeScript directly
- **Production**: Client built to `dist/public/`, server bundled to `dist/index.cjs` via esbuild, served with `express.static`

# External Dependencies

- **PostgreSQL** — Primary data store, required via `DATABASE_URL` environment variable
- **Leaflet Tile Server** — Uses CartoDB Dark Matter tiles for map rendering (external CDN)
- **Google Fonts** — Loads Inter, Rajdhani, JetBrains Mono, DM Sans, Fira Code, Geist Mono, and Architects Daughter fonts
- **Replit Plugins** — `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner` (dev only, Replit-specific)
- **No authentication** — The app currently has no auth mechanism
- **No external APIs actively consumed** — Satellite events table has a `nasaId` field suggesting future NASA EONET integration, but no active integration exists