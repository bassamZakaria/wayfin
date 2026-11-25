# Wayfin website — design (phase 1: `apps/web` only)

> **Packages (travel deals / plans / pricing rules) are not in this phase unless you say otherwise.** They are
> authored in the admin, so they are designed with the admin in phase 2.

## Intent
Octopus.Travel (job: Senior Frontend, React Native) has an iOS app and only a landing page on the web. Their app
resells hotels from a wholesaler (privacy policy names GTBeds and wbe.travel). This website is the booking site they
don't have yet, built under our own brand (Wayfin / Finn), to show in the application video that Bassam can build it:
Next.js SSR + SEO, strict TS, RTK Query, WCAG 2.2 AA, Arabic RTL, a supplier connector, tests.

## Goals
- Full booking flow on the web, in **Arabic (default) and English**, fully RTL in Arabic.
- UI rebuilt on **MUI 9**, themed from `packages/ui` tokens.
- Hotel search goes through a **server-side supplier connector**; phase 1 ships a **mock supplier that mimics
  LiteAPI responses**. A real LiteAPI adapter (free sandbox key) drops in behind the same interface.
- Deployed for free and demo-proof (works with no keys).

## Non-goals (this phase)
- Admin (phase 2: users, bookings, packages), mobile (phase 3: React Native Paper + RTL).
- **Any hand-written server cache.** Caching now = RTK Query in the browser + Next static generation / revalidate
  for hotel pages. Redis is the stated next step in the video.
- Real payments (Stripe), real auth provider changes.

## Anti-goals
- Copying Octopus's name, mascot, colours or copy.
- Supplier keys reaching the browser.
- A demo that breaks on camera (empty trips, failing API).

## Constraints
- `AGENTS.md` rules: pnpm, strict TS, logic in `packages/core` with tests, data via RTK Query + `DataSource`,
  tokens only from `packages/ui`, WCAG 2.2 AA. `pnpm typecheck && pnpm test` green across **all** apps.
- Admin and mobile still use Tailwind / the current `Hotel` + `Room` types → changes must be **additive**.
  `theme.css` and its test stay (admin imports it).
- Free services only.

## Approaches considered
| | Approach | Verdict |
|---|---|---|
| UI | MUI vs shadcn/Radix + Tailwind vs Mantine | **MUI** (user's pick; mature RTL, App Router integration, a11y defaults) |
| Cache | own in-memory TTL cache / Next built-in cache / Redis | **None in phase 1** (user: leave it). Redis in the video |
| Supplier | mock only / LiteAPI sandbox / Hotelbeds eval (50 req/day) | **Mock shaped like LiteAPI first**, LiteAPI adapter behind env var |
| Mobile UI (later) | Paper / Tamagui / gluestack / Expo UI | **React Native Paper** (user's pick) |

## Design

### 1. Supplier connector (server only)
- New `HotelSupplier` interface in `packages/api` (server-only module): `suggestPlaces(text, lang)`,
  `getHotel(id, lang)`, `searchRates(query)`, `prebook(offerId)`.
- `createMockSupplier()` returns **LiteAPI-shaped JSON** (built from `@wayfin/seed`, prices varying by dates/weekends,
  ~600 ms latency) and the same mapper as the real adapter converts it to our types. So the mapper is exercised now.
- Price mapping (from LiteAPI docs): member price = `retailRate.total`; public (struck) price =
  `max(retailRate.initialPrice, suggestedSellingPrice)`; refundable = `cancellationPolicies.refundableTag === "RFN"`;
  room name = `rates[].name` (raw supplier string, as Octopus shows). If public ≤ member, no saving badge.
  LiteAPI can return HTTP 200 with an `error` object → mapper throws a typed error.
- `createLiteApiSupplier(key)` used when `LITEAPI_KEY` is set; otherwise mock. Phase-1 scope: write + unit-test the
  mapper against recorded sample JSON; live wiring is the last task and needs Bassam's sandbox key.

### 2. Server routes (Next route handlers = the shared backend for web now, mobile later)
`GET /api/places?q=&lang=`, `GET /api/hotels/:id?lang=`, `POST /api/rates`, `POST /api/prebook`. Input validated with
zod from `packages/types`. Only supplier reads go here.

### 3. Data layer
- Add `searchHotels(q): Promise<HotelOffer[]>` to `DataSource` (mock + Firestore implement it with today's
  `searchOffers`, so admin/mobile keep working). `HotelOffer` stays the shape the UI uses.
- Web builds a composite `DataSource`: supplier methods → HTTP to `/api/*`; bookings and profile stay on the client
  mock/Firestore (a server-memory mock would lose bookings between serverless calls).
- RTK Query: `searchHotels` endpoint calls `dataSource.searchHotels`; `keepUnusedDataFor` ~5 min on search.

### 4. i18n + RTL
- `next-intl`, routes `/[locale]/…` with `ar` (default) and `en`; middleware redirects `/` by `Accept-Language`,
  falling back to `ar`. `<html lang dir>` set per locale. `hreflang` alternates + per-locale metadata.
- MUI: `AppRouterCacheProvider` from `@mui/material-nextjs` with an RTL Emotion cache (stylis `prefixer` +
  `stylis-plugin-rtl`, to confirm against MUI 9 RTL docs) when `dir=rtl`; theme `direction` matches.
- Directional icons (back arrows, chevrons) flip in RTL. Logical properties only.
- Numbers/money/dates via `Intl` with the locale. **Call: Latin digits in Arabic** (`ar-EG-u-nu-latn`) — prices
  and dates are easier to compare and match supplier/passport data; switchable later.
- Messages in `packages/i18n` (`ar.json`, `en.json`) so mobile reuses them. **Arabic copy is a draft for Bassam to
  review.** Supplier strings (room names, hotel descriptions) stay as the supplier returns them; `lang` is passed.

### 5. UI on MUI (Tailwind removed from `apps/web` only)
- Theme generated from `packages/ui` tokens (palette, radius, spacing); font: Readex Pro (Arabic + Latin) via
  `next/font`.
- Rebuild each screen once with MUI + translations together, one screen per PR: layout/nav → home → search wizard
  (MUI Dialog / bottom Drawer on phones) → results + filters (Slider, Chips, Switch for visa-ready) → hotel detail →
  paywall → checkout + voucher (print) → trips → profile/membership → onboarding quiz → welcome/sign-in.
- Behaviour per `docs/SPEC.md` stays the same (guest "Reveal price", paywall, visa-ready mode, WhatsApp support).

### 6. SEO / pages
- Hotel pages: pre-render the seed hotels × 2 locales at build; others render on demand with `revalidate` (1 day).
  Prices load client-side for the chosen dates (no price in static HTML).
- `sitemap.xml`, `robots.txt`, JSON-LD `Hotel` on hotel pages, Open Graph per locale.

### 7. Persistence for the demo
Mock bookings/profile/plan persisted to `localStorage` so a reload mid-video keeps trips (ROADMAP item 2).

### 8. Tests
- Vitest: supplier mapper (sample LiteAPI JSON incl. error-200 case), price mapping, locale formatting.
- Testing Library: SearchWizard, FiltersSheet.
- Playwright projects: desktop-en, phone-ar (RTL, 390×844), desktop-ar. Existing `search.spec.ts` rewritten for
  locale routes + MUI roles; plus axe check (`@axe-core/playwright`) on home, results, hotel.
- Manual check in a real browser: desktop + phone + RTL, every screen.

### 9. Deploy
Vercel Hobby (free), mock mode, no keys needed. (Azure Static Web Apps free tier is the alternative to mention since
Octopus uses Azure.)

## Calls made on Bassam's behalf (check these)
1. "Website" = `apps/web` only; admin is phase 2, mobile phase 3.
2. Arabic is the default locale; Latin digits in Arabic.
3. Packages deferred to the admin phase.
4. Tailwind removed from web only; admin keeps it until phase 2.
5. Supplier reads server-side; bookings/profile stay client-side in mock mode.
6. Vercel for the demo deploy.
7. Font: Readex Pro.

8. Visual direction approved 25 Nov (mockup): existing teal/sand tokens, **member price as a ticket stub**
   (dashed perforation, sand) on cards, hotel page and desktop hero; **Readex Pro** for Arabic + Latin
   Finn speech bubbles in the search wizard; floating tab bar on phones.
9. Arabic tone: friendly Egyptian ("رايح فين المرة دي؟"), draft for Bassam to review.

## Builder-check answers (calls, 25 Nov)
1. **Rate contract:** new additive types in `packages/types`: `RateOffer { offerId, roomName, boardName?,
   refundable, cancelUntil?, publicTotal, memberTotal?, currency }` (stay totals, cents) and
   `StayOffer { hotel: HotelSummary, nights, best: RateOffer, rates: RateOffer[] }`. Web results, hotel detail,
   checkout, visa-ready and trips read these. `Hotel`/`Room`/`HotelOffer` stay for admin + mobile until their phases.
   This shape is the contract mobile will follow.
2. **Member prices are hidden on the server for guests.** `/api/rates` omits `memberTotal` unless the request has
   a member session. Mock mode: subscribing calls `/api/session` which sets an httpOnly `wf_plan` cookie.
   `shortcut: unsigned cookie in mock mode, replace with a verified Auth0/Firebase token when real auth lands.`
3. **Mock supplier only for search this phase.** LiteAPI = adapter + mapper unit-tested on recorded JSON; place-id
   mapping, supplier hotel ids in sitemap and live wiring come when there is a key.
4. **Web is mock-only this phase.** Firebase mode must still compile; admin-edited hotels not reflected on the web
   (accepted).
5. **No deadline given → order by the demo path:** layout/i18n/theme → home → search → results → hotel → paywall →
   checkout → trips (AR + EN), then profile/membership, onboarding, welcome, SEO extras, LiteAPI adapter, deploy.

## Left to the builder
Exact component breakdown, MUI component choices per screen, message keys, sample-JSON fixtures, PR slicing within
the order above.

## Addendum (25 Nov, approved by Bassam)
1. **Palette = Octopus's** (from octopus.travel CSS): primary `#3B1244`, background `#F4FAFB`, secondary surface
   `#EBF3F4`, text `#15100F`, muted `#70615C`; estimated from app screenshots: badge/stub `#7A3E9D`/`#F3EAF7`,
   saving green `#2E8B7A`. Fonts: Funnel Sans (Latin) + Readex Pro (Arabic). Name, mascot (Finn) and copy stay ours.
   Demo deploy is `noindex`.
2. **No live LiteAPI client** (no key available): LiteAPI-shaped mock + mapper only.
3. **Scope = the whole app on the web** (their web is only a download page) plus: destinations list, city page
   listing hotels (no dates), packages list + detail + book, How it works, FAQ, membership pitch, About, Privacy,
   Terms, WhatsApp support. ~20 screens.
4. **Nothing static: all content comes from the backend** so mobile reuses it. Server package `@wayfin/backend`
   holds the supplier (hotels, rates) and a `ContentStore` (destinations, packages, plans, onboarding quiz config,
   reviews, pages, FAQ, promo banner) with localized `{ ar, en }` fields resolved per request. Mock store reads
   `@wayfin/seed`; Firestore/admin later. Exposed as `/api/*` routes; server components call the same functions.
   Only UI chrome (button/label text) lives in `packages/i18n`.
5. Execution: native (built in this session), then the multi-agent review loop on the branch.
