# Wayfin

Member-price hotel booking: **web** (Next.js), **mobile** (Expo, iOS + Android) and a **back office**, in one Turborepo monorepo.
Built as a portfolio demo of shared-logic / platform-UI architecture. Behaviour spec: [docs/SPEC.md](docs/SPEC.md).
Market analysis and the extra feature (visa-ready booking): [docs/MARKET.md](docs/MARKET.md).

## Quick start

```bash
nvm use            # Node 22
corepack enable    # pnpm 10
pnpm install
pnpm dev:web       # API on http://localhost:4100 + web on http://localhost:3000
pnpm dev:admin     # http://localhost:3001  (mock mode: any email = admin)
pnpm dev:mobile    # Expo: press i / a, or scan with Expo Go
```

No keys needed: without Firebase env vars everything runs on **mock data + mock auth**.

## Layout

```
apps/
  api/      NestJS 11 API (@wayfin/api-server): supplier, content, sessions, bookings, profile, /api/admin/*
  web/      Next.js 16 App Router + MUI 9: Arabic (RTL, default) + English, SSG listings, Playwright e2e
  admin/    Next.js back office: dashboard, hotels + rates, bookings, members, packages (calls /api/admin/* through a server-side proxy that adds ADMIN_API_KEY)
  mobile/   Expo SDK 58 + Expo Router: tabs, form-sheet search, paywall
packages/
  types/    zod schemas + TS types (Hotel, Room, Booking, Filters…)
  core/     pure logic: pricing, savings, search/filter/sort, quiz persona, money/date format (Vitest)
  api/      RTK Query clients for the Nest API (web, native, admin) + slices + store
  auth/     AuthClient interface; Firebase adapter + mock adapter (Auth0 = one more adapter)
  ui/       design tokens + mascot shapes, shared by web (theme.css) and mobile (StyleSheet)
  seed/     fictional destinations, hotels, deals, pages (AR + EN)
  i18n/     UI labels in Arabic and English, shared by web and mobile
```

### Where the line is between shared and platform code

| Shared (packages) | Per platform (apps) |
|---|---|
| Types and validation, pricing, search, filters, quiz logic | Screens, navigation, gestures, sheets |
| API definition (RTK Query hooks), cache, state | Rendering: DOM + Tailwind vs. React Native + StyleSheet |
| Auth interface | Auth UI and native sign-in flows (expo-auth-session) |
| Design tokens, mascot shape data | Components that use them |

UI components are **not** shared on purpose. Web and native have different interaction models (hover, focus rings,
`<dialog>`, SEO markup vs. form sheets, haptics, safe areas). Sharing tokens and logic gets most of the reuse without
the lowest-common-denominator UI. React Native Web is the option if a screen ever needs to be identical.

## Website (apps/web)

- **Routes:** `/ar/...` (default, right-to-left) and `/en/...`. `/` redirects by browser language.
- **Everything comes from the backend.** Hotels, prices, destinations, deals, plans, quiz options, reviews, FAQ and
  legal pages are served by the NestJS API in `apps/api`; web proxies `/api/*` to it (`API_ORIGIN`, default
  `http://localhost:4100`) and `next build` needs it running. Mobile will call the same routes with a bearer token. Only button
  and label text lives in `@wayfin/i18n`.
- **Supplier:** `createMockSupplier()` returns LiteAPI-shaped responses run through the same `mapRates` mapper a real
  supplier (LiteAPI, GTBeds) would use. Swap it in `apps/api/src/integrations/supplier/supplier.module.ts`.
- **Member prices are hidden on the server.** `/api/stays` and `/api/rates` drop `memberTotal` unless the request has a
  member session (an opaque `wf_sid` HttpOnly cookie, or `Authorization: Bearer` from `POST /api/session/token`).
- **Caching:** RTK Query in the browser; listings and hotel pages are statically generated and revalidated.
  The API caches supplier rates (10 min) and hotel content (1 day) in memory; Redis is the next step.
- **Analytics:** Vercel Web Analytics (page views) and Speed Insights (real-user Core Web Vitals), enabled in the Vercel
  project. Home-page events: `search_opened`, `search_submitted`, `destination_clicked`, `deal_clicked`
  (`src/lib/analytics.ts`). Custom events show on Vercel Pro; page views and vitals are free.
- **Performance:** Lighthouse on the prod build, home page: mobile 89 to 90, desktop 99 to 100, accessibility 100, CLS 0.
  The Firebase SDK is only bundled when `NEXT_PUBLIC_FIREBASE_API_KEY` is set (`src/lib/firebase.off.ts`).
- **Demo deploys are `noindex`.** Set `WAYFIN_NOINDEX=0` and `NEXT_PUBLIC_SITE_URL` for a real launch.
- **Tests:** `pnpm test` (Vitest + Testing Library); `pnpm e2e` runs Playwright on desktop-en, phone-ar and desktop-ar,
  including axe WCAG 2.2 AA checks.

## Scripts

| Command | What it does |
|---|---|
| `pnpm typecheck` | `tsc` in every workspace (strict) |
| `pnpm test` | Vitest in packages |
| `pnpm build` | builds web + admin |
| `pnpm e2e` | Playwright (desktop Chrome + iPhone WebKit) against a production build |

## Deploy (free)

**API (`apps/api`): any Node 22 host** (Render, Railway, Fly.io). Deploy it first; web needs it to build.
- Build: `pnpm install --frozen-lockfile`. Start: `pnpm --filter @wayfin/api-server start` (runs `tsx`, listens on `PORT`, default 4100).
- Env vars: `NODE_ENV=production` (marks the session cookie `Secure`) and `ADMIN_API_KEY` (a long random string; without it
  production refuses every `/api/admin/*` call).
- Data lives in API memory: members, sessions and bookings reset on every restart or redeploy, and the API must run as
  a single instance. Fine for a demo; move the repositories in `apps/api/src/data-service` to a real database first.

**Web: Vercel (Hobby).** Import the repo with root directory `apps/web`, framework Next.js (Vercel detects pnpm + Turborepo).
- `API_ORIGIN` (required): the deployed API's https origin. It must be reachable **at build time**: `next build`
  prerenders listings and content pages from it, and at run time web proxies `/api/*` to it.
- Optional: `NEXT_PUBLIC_SUPPORT_WHATSAPP`, `NEXT_PUBLIC_SITE_URL`, `WAYFIN_NOINDEX=0` for a real launch, `NEXT_PUBLIC_FIREBASE_*` (below).

**Admin: local only.** Run `pnpm dev:admin` against your API. Do not deploy it yet: admin sign-in is a mock, so
anyone who can reach the admin app can use the admin API through its proxy. It needs real admin accounts first.

**Firebase (optional, Spark free): sign-in only.** All data (hotels, bookings, members, sessions) is served by the API;
Firestore is not used. Setting `NEXT_PUBLIC_FIREBASE_*` switches web sign-in to Firebase Auth (Email/Password, Google,
Anonymous), but Firebase sign-in does not open an API session yet, so bookings and profile do not work end to end in
that mode. Leave the keys empty for the demo.

**Mobile: Expo.** `npx expo start` + Expo Go for demos; `eas build --profile preview` for installable builds (free tier).
Standalone and EAS builds have no Metro host to find the API on, so set `EXPO_PUBLIC_API_ORIGIN` to the deployed https
API (in `apps/mobile/.env` or the EAS environment) before building.

## CI

`.github/workflows/ci.yml`: typecheck → test → build on every PR, then Playwright e2e.
