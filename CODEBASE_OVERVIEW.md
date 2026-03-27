# Codebase Overview: BetSmoke

> A soccer betting research application that proxies SportsMonks football data and pairs it with persistent user notes for disciplined betting decisions on external platforms.

## Quick Facts

| Attribute | Value |
|-----------|-------|
| Language | JavaScript (ES6+, ESM modules) |
| Backend | Node.js + Express.js 5.2 |
| Frontend | React 19 + Vite 7 + Tailwind CSS 4 |
| Database | PostgreSQL 16 via Prisma 7 (Docker) |
| Auth | JWT (jsonwebtoken) + bcrypt |
| External API | SportsMonks v3 (Standard Plan: PL, FA Cup, Carabao Cup) |
| Deployment | Vercel (frontend), backend TBD |
| Codebase size | ~119 source files, ~17k LOC backend + ~16k LOC frontend |

## Architecture

BetSmoke is a **two-tier monolith** — an Express.js backend acting as both API proxy and data store, consumed by a React SPA.

**Backend** follows a clean layered architecture: `routes/ → services/ → SportsMonks API`, with cross-cutting `middleware/` for auth and rate limiting. The `sportsmonks.js` service (1069 lines, 40+ functions) is the workhorse — every function wraps a SportsMonks endpoint with the `cache.getOrFetch()` pattern, so the caching and skip-cache-for-auth-users logic is uniform. A second service, `types.js`, manages an in-memory Map cache (~1200 entries) of SportsMonks reference types loaded at server startup.

**Frontend** is a standard React SPA with `AuthContext` for state, `react-router-dom` for routing, a centralized `api/client.js` with typed API method objects (`authApi`, `notesApi`, `dataApi`, `adminApi`), and a `utils/formatters.js` utility layer that enforces user preference consistency (timezone, date format, odds format, temperature unit) across all displays.

The key architectural insight: **all data routes are public** (anonymous users see cached data), but authenticated users send a JWT which triggers `optionalAuthMiddleware` → sets `req.user` → passes `skipCache: true` to get fresh API data. Only Notes and Account routes require authentication.

### Directory Map

```
betsmoke/
├── src/
│   ├── index.js                 — Express entry point, all route mounting & admin endpoints
│   ├── db.js                    — Prisma client singleton (PrismaPg adapter)
│   ├── routes/                  — 12 route files (auth, notes, teams, fixtures, odds, etc.)
│   ├── services/
│   │   ├── sportsmonks.js       — SportsMonks API wrapper (40+ cached functions)
│   │   ├── cache.js             — node-cache with 11 TTL tiers + getOrFetch helper
│   │   ├── types.js             — In-memory types cache + API sync + enrichment helpers
│   │   └── email.js             — Mailjet email service (password reset)
│   └── middleware/
│       ├── auth.js              — authMiddleware, optionalAuthMiddleware, adminMiddleware
│       └── rateLimiter.js       — 4 rate limit tiers (global/auth/data/livescores)
├── frontend/src/
│   ├── App.jsx                  — Route definitions (public, protected, data routes)
│   ├── api/client.js            — Centralized fetch wrapper with auth token injection
│   ├── context/AuthContext.jsx  — Auth state, login/logout, preference management
│   ├── components/              — Navbar, LeagueStandings, MatchPredictions, etc.
│   ├── pages/                   — 16 page components (FixtureDetail is 3486 lines!)
│   └── utils/formatters.js      — Timezone, date, odds, temperature formatting
├── prisma/
│   ├── schema.prisma            — 5 models, 5 enums, 9 migrations
│   └── migrations/              — Migration history (Dec 2024 – Jan 2026)
├── scripts/                     — promote-admin.js, seed-sportsmonks-types.js
└── docs/                        — API.md, ARCHITECTURE.md, README.md
```

### Entry Points

- **Backend start**: `src/index.js` — loads types cache, mounts all routes, starts Express on PORT 3001
- **Frontend start**: `frontend/src/main.jsx` → `App.jsx` (BrowserRouter + AuthProvider)
- **Scripts**: `scripts/seed-sportsmonks-types.js` (initial DB seed), `scripts/promote-admin.js` (user promotion)

### Data Flow

**Typical request (e.g., GET /fixtures/date/2024-12-26)**:

1. Client sends GET request (with or without Bearer token)
2. `globalLimiter` checks IP rate (300/15min) → `dataLimiter` checks data rate (200/15min)
3. `optionalAuthMiddleware` sets `req.user` if valid JWT present (no rejection if absent)
4. Route handler calls `sportsmonks.getFixturesByDate(date, { skipCache: !!req.user })`
5. `cache.getOrFetch()` checks node-cache (30min TTL for fixture lists):
   - **skipCache=true** (auth'd user): Always fetches fresh from SportsMonks, caches for anonymous
   - **skipCache=false** (anonymous): Returns cached if available, else fetches
6. `enrichFixtureWithTypes()` adds human-readable `typeName` to all `type_id` fields
7. JSON response returned to client

**Notes flow** is the only fully protected path: `authMiddleware` → validates JWT → Prisma CRUD with ownership checks.

## Domain & Purpose

BetSmoke is a **betting journal + research terminal**. It does NOT place bets or process payments.

### Key Domain Concepts

- **User** — Registered account with preferences (timezone, odds format, date format, temperature) and optional admin flag
- **Note** — User-created research note with title/content, linked to football contexts via NoteLink junction table
- **NoteLink** — Polymorphic context link (team/fixture/player/league/betting/general) with isPrimary flag. One note can link to multiple contexts.
- **SportsMonksType** — ~1200 reference types (statistics, events, positions, injuries, predictions, etc.) stored locally per SportsMonks best practice
- **PasswordReset** — Time-limited, one-use tokens for email-based recovery

### External Data (SportsMonks Standard Plan)

Coverage limited to: **Premier League (ID 8)**, **FA Cup (ID 24)**, **Carabao Cup (ID 27)**. Provides fixtures, lineups, events, statistics, standings, H2H, odds, predictions, players, transfers, injuries.

## Patterns & Conventions

### Code Style
- **ES6 modules** (`import`/`export`, `"type": "module"`)
- Arrow functions, `const`/`let`, async/await, destructuring, template literals
- Verbose commenting with section headers (`// ============================================`)
- Every logical section has explanatory comments
- No TypeScript — plain `.js` with `.jsx` for React

### Error Handling
- Routes: try/catch → `res.status(4xx/5xx).json({ error: '...' })` consistently
- Services: throw on API error, let routes catch and format response
- Frontend: try/catch in async handlers, error state displayed in UI
- SportsMonks errors bubble up with original message

### Testing Approach
- **No automated tests** (`npm test` is a placeholder). Testing is manual via curl commands.

### Common Abstractions
- `cache.getOrFetch(key, fetchFn, ttl, { skipCache })` — universal cache-or-fetch pattern used in every service function
- `optionalAuthMiddleware` — the glue that enables public-but-fresh-for-auth-users access pattern
- `enrichFixtureWithTypes()` — enriches any fixture object with type names throughout
- Frontend `formatters.js` — all display formatting respects user preferences via consistent function signatures

## Dependencies

### Key External Dependencies

| Dependency | Purpose |
|-----------|---------|
| express 5.2 | HTTP framework (note: v5, not v4) |
| @prisma/client 7.2 | Database ORM with PrismaPg adapter |
| node-cache 5.1 | In-memory caching with TTL |
| jsonwebtoken 9.0 | JWT token creation/verification |
| bcrypt 6.0 | Password hashing |
| express-rate-limit 8.2 | Rate limiting middleware |
| node-mailjet 6.0 | Email sending (password reset) |
| react 19.2 | Frontend UI framework |
| react-router-dom 7.11 | Client-side routing |
| @hello-pangea/dnd | Drag-and-drop (used in Notes page) |
| @iconify/react | Icon library |
| tailwindcss 4.1 | Utility-first CSS |
| vite 7.2 | Frontend build tool |

### Internal Module Dependencies

```
index.js (orchestrator)
  ├── routes/* → services/sportsmonks.js → SportsMonks API
  │            → services/types.js → Prisma (sportsmonks_types)
  │            → services/cache.js (node-cache)
  ├── routes/auth.js → Prisma (users), services/email.js
  ├── routes/notes.js → Prisma (notes, notelinks)
  └── middleware/* (cross-cutting)

frontend/App.jsx
  ├── context/AuthContext.jsx → api/client.js → backend API
  ├── pages/* → api/client.js (dataApi, notesApi, authApi)
  └── utils/formatters.js (shared by all pages)
```

## Build, Test & Deploy

### Build
```bash
# Backend
npm install && npx prisma generate
docker start betsmoke-db  # PostgreSQL
npm run dev               # nodemon on port 3001

# Frontend
cd frontend && npm install && npm run dev  # Vite on port 5173
```

### Test
No automated test suite. Manual testing via curl commands against running server.

### Deploy
- Frontend deployed to **Vercel** with SPA rewrite config
- Backend deployment configuration is **not yet implemented** (listed as TODO)
- `VITE_API_URL` env var points frontend to production API

## Notable Observations

1. **FixtureDetail.jsx is 3486 lines** — the largest single file by far. Monolithic page component handling match info, scores, odds, predictions, lineups, events, stats, injuries, weather, and more. Prime candidate for decomposition.

2. **Express v5** — newer version with some breaking changes from v4. Worth noting when consulting Express docs.

3. **Prisma 7 with adapter pattern** — uses `PrismaPg` adapter rather than direct connection string. Generated client output to `src/generated/prisma/`.

4. **Two caching layers**: Types service has its own in-memory Map cache (loaded at startup, ~1200 entries, persists for server lifetime). Broader `cache.js` uses node-cache with 11 TTL tiers ranging from 15 seconds (in-play livescores) to 7 days (reference data).

5. **No test framework** — significant gap for an application with this much surface area.

6. **Admin endpoints live in index.js** — cache management and types sync defined directly in entry point rather than dedicated admin route file.

7. **`nanobanana-output/` and `frontend/src/assets/marketing/`** are untracked — appear to be generated marketing assets.

8. **Migration history spans Dec 2024 – Jan 2026** — 9 migrations showing incremental schema evolution.
