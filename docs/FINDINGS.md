# Findings — everything learned on 25 Nov 2026

One place for what we found, so none of it has to be redone. Screenshots from the iOS recording are in
`docs/reference/octopus-app/` (file names start with the second they appear in the recording).
Structured spec: `SPEC.md`. Market research: `MARKET.md`.

> **Status of the code:** a first scaffold was built in one pass *without* the brainstorming/planning skills and
> with many decisions taken alone (list at the bottom). Treat the code as a draft to review, not as decided.

---

## 1. The job

**Senior Frontend Developer (React Native), Octopus.Travel**, Cairo, hybrid, full-time, paid in USD.
LinkedIn job 4493345647; 100+ clicked apply within 4 hours of posting. The company asks for a **video showing a project**.

What they say they are: a hotel booking app; members search and book hotels at member prices, manage trips and get
vouchers in one app. iOS app is React Native. Small team, each engineer owns parts end to end. octopus.travel says it is
built for **Egyptians travelling abroad**, with member-only rates, hand-picked hotels and **WhatsApp support with human agents**.

**Requirements (from the post):**
- Strong React web in production; strict TypeScript
- Production React Native, ideally Expo (Expo Router, EAS Build, config plugins)
- Built or migrated a monorepo with shared packages (npm/pnpm workspaces, Turborepo or Nx)
- Knows where to draw the line between shared logic and platform UI, and why
- Redux Toolkit + RTK Query, or a similar data/cache layer
- REST + OAuth/OIDC login (**they use Auth0**); WebSockets or SignalR a plus
- Next.js in production with SSR and SEO basics
- Responsive layouts, **accessibility WCAG 2.2 AA**, Core Web Vitals
- Tests: unit (Jest/Vitest + Testing Library), e2e (Playwright, Detox or Maestro)
- Clear written English; short plain text in PRs and docs
- Productive with AI coding tools (Claude Code named), and reviews what they produce
- Native iOS (Swift) or Android (Kotlin) (line was cut off in the page; likely listed as a requirement)
- **Application form check:** the post asks applicants to start the answer to the *last question in the form* with the
  word **"Ollie"** (their mascot's name), to show they read the whole post.

**Nice to have:** Expo Modules API / Nitro / TurboModules; App Store + Google Play releases (signing, review, store
setup); push notifications, deep links, universal links; Firebase (Crashlytics, Remote Config) and PostHog;
React Native Web (and knowing when not to use it); **Azure DevOps and Azure hosting** (e.g. Static Web Apps);
travel/booking/e-commerce.

**How they work:** quality over speed (PR + review + green CI, test on a real device); ship small and learn;
smallest change that solves the problem; write things down.

**Bassam's fit vs gaps** (from the job-search notes): strong on Next.js, TS, RN (ORA app), Testing Library +
Playwright, WebSockets (Minly Live), Firebase, Nx monorepo (Olympus), Claude Code. Gaps: **WCAG** (no experience),
Auth0/OIDC (has Cognito), Expo-specific tooling and Turborepo (confirm), RTK Query (confirm), native Swift/Kotlin
(3 years Java helps).

---

## 2. The Octopus iOS app, screen by screen (recording 15:42–15:44)

Brand: **Octopus**, tagline "Cheaper hotels. Always". Purple palette. Mascot **Ollie** (purple octopus) appears in
speech bubbles on almost every step. App version shown: v1.0.0. Bottom tab bar floats: **Home · My Trips · Profile**.

### Auth (068s)
- Continue with Apple / Continue with Google / Continue with Email; "Agree to our terms of use and privacy policy"
  checkbox; "Continue as guest".
- Signed in with Apple using **Hide My Email** (email shown as `…@privaterelay.appleid.com` in Personal Details).

### Onboarding quiz (072–096s) — runs for guests, progress bar, Back, Skip
1. "Hi there, I'm Ollie. Are…" → **Ready**
2. "What's your nationality?" — searchable list of all countries with flags
3. "What currency do you…" — UAE Dirham, Euro, US Dollar → confirmation "US Dollar it is, Guest. That's what you'll see from here."
4. "Guest, members on [stay length] save…" — bar chart: 1–3 nights **$30**, 4–6 **$80**, 7–14 **$160**, 2 weeks+ **$290**, Always travelling **$4,000+** → "Sounds good"
5. "How often do you travel?" — once a year or less, 2–3/yr, 4–6/yr, 6+/yr, around once a month, more than once a month
6. "How old are you?" — 18–28, 29–44, 45–60, 61+
7. Insight: bell curve, "**48%** of 29–44 year olds travel less than you", "That makes you" → badge **"The Regular"** → "Sounds good"
8. "And what kind of hotel do you usually go for?" — Five-star or boutique, Solid four-star, Three-star clean and simple, It varies
9. "Loved by real people" — 3 reviews (Karim G., Hamed A., Yasmine E.), one mentions WhatsApp support and Bodrum
10. "Save your progress. Create an account" — Apple / Google / Email, or **Maybe later**

### Home (000s, 136s)
- "Welcome back" + name (or "Guest"); "Where do you want to go?"; search field "Find a hotel or destination".
- **Trending destinations**: big paged image cards with a country chip (flag) and "Explore →" — Paris, Istanbul,
  Riyadh, Dubai, London seen. Order changed between sessions (personalised or rotating).
- A promo banner slid in from the top once.

### Search wizard (004–010s, 138–158s) — bottom sheet, one section open at a time, Clear / Next
- **Where** ("Where would you like to go?"): global autocomplete — cities, **airports** (London Luton, Gatwick),
  landmarks (London Bridge), hotels, with country flags; matched US "Lindon" too → looks like a geocoder / supplier
  region API, not a fixed list.
- **When** ("Let's set your dates"): month-by-month calendar, range select; collapsed row shows "Dec 10 to Dec 18 · 8 nights".
- **Travellers** ("Who is travelling with you?"): Adults (12+), Children (0 to 12), Rooms. Steppers start at **0**;
  Next disabled until valid. As guest: **"More rooms need an account"**.

### Results (016–028s member, 132–140s guest)
- Header pill: back · city · "Dec 10–18 · 1 guest · 1 room" · filter icon. Skeleton cards while loading (a few seconds).
- Card: image carousel with dots, badge **"Members save 44%"** (or "8% off"), name, stars, room type
  ("Bed in Dormitory Standard (Non Refundable)", "Standard Double or Twin Room - 2 Twin Beds (Non Refundable)"),
  refund chip, struck public price, member price, "Total incl. taxes & fees".
- **Guests see a lock + "Reveal price"** instead of the member price; struck public price still visible.
- Seen Istanbul (Dec 10–18): Cheers Vintage Hostel $185, The Magnaura Palace $569, Sura Hagia Sophia Hotel.
  London (Jan 7–16): Arlington House Apartments (44%), The Stafford London (10%), Corinthia London (10%),
  The Ritz London (7%), St Martins Lane (18%). Some cards fall back to the mascot image when a hotel has no photo.
- Room names and refund status come straight from the supplier (raw strings) → they use a bed bank / supplier API.

### Filters (044s)
- Search for hotels (by name); Sort by "Hotel Star Rating (highest first)" dropdown; Refund status (Non-refundable,
  Refundable); Hotel rating (star chips); Price range dual slider (**$88–$6,419** for Istanbul); Clear / Show Results.

### Hotel detail (030–038s, 138s)
- Gallery, back; name + stars; full address ("Alemdar Mah. Ticarethane Sk. 10, Istanbul, 34122").
- **"OCTOPUS MEMBER PRICE" · "18% OFF" · "You Save $161"** with Ollie.
- Amenities grid (Spa, Internet, Bathroom with Shower, Bathroom with Bath, Tea/Coffee, Safe, TV Cable/Satellite,
  Mini Bar) + View all; About paragraph.
- Sticky footer: "Total for your stay" **$886 → $725** · **Book now**. Guest → **Sign in** instead.

### Membership paywall (040s) and Membership screen (060s)
- Sheet: "Save $161 on this booking! Join members and unlock our exclusive member rates today."
- **Annual $89.00/year** ("Only $7.42/month", ribbon "SAVE $30.88") · **Monthly $9.99/month** → Subscribe now.
- Membership screen: "You're on the Free Plan … Subscribe to unlock member prices and savings on every booking";
  "Become a member … access to the best deals at over 2 million properties world wide".

### My Trips (052s)
- Empty: sleepy Ollie, "No trips yet", "Your next adventure awaits…", **Start exploring**.

### Profile (054–066s)
- Initials avatar + name. Account & membership: Personal Details, Membership, Payment Methods. Preferences: Currency.
  Privacy & legal: Privacy and Data, Legal. Information: About Octopus. Sign Out. v1.0.0.
- **Personal Details**: Full name (Change), Email, Nationality (Change). Copy: details are used for bookings and must
  match the passport; the **name can only be changed once**.
- **Payment Methods opens Stripe**: iOS prompt *"OctopusTravel" wants to use "billing.stripe.com" to sign in* →
  they use the **Stripe Customer Portal** in an auth session (subscriptions via Stripe Billing).

### Tech we can infer (inference, not confirmed)
- React Native (stated) — likely Expo; Auth0 (stated) behind Apple/Google/email; Stripe Billing + Customer Portal;
  hotel inventory from a supplier/bed bank (raw room names, 2M+ properties claim); RTK Query (stated in the post).

---

## 3. Market findings (summary — full table with sources in MARKET.md)
- Egyptian outbound trips ~4.9M in 2026 → 5.2M by 2029 (Fitch via Business Today Egypt); mostly to the Middle East.
- Card FX limits since late 2022; eased Aug 2025 (fees 5% → 3% at NBE/CIB); cash withdrawals abroad still ~$150–250/month.
- Free member pricing is everywhere: Booking Genius (10–20%), One Key, Agoda VIP. A paid plan must beat free.
- **Tripadvisor Plus ($99/yr) died in 2024** — hotel chains objected to rates below their public prices; few people
  travel enough. Octopus's "Reveal price" (closed group) and savings-by-stay quiz are answers to exactly that.
- Wego added **valU instalments (6–60 months)** for flights and hotels in Egypt, 21 Jul 2026.
- Schengen consulates in Cairo require proof of accommodation; Germany wants a booking number + PIN; Malta wants dates
  to match flights. Global refusal rate 14.8% (2024); Egyptians reported higher (~25%, unofficial).

**Gaps in Octopus:** no visa help, USD-only pricing, no instalments, multi-room needs an account.
**Feature idea built in the draft:** *visa-ready booking* (free-cancellation-only mode + embassy-ready confirmation).
Alternatives: EGP checkout + valU, price-drop rebooking, family/group rooms.

---

## 4. Decisions taken alone in the draft (to decide properly)

| # | Draft choice | Options |
|---|---|---|
| 1 | Brand "Wayfin", whale mascot "Finn" | Own name; any name that is not Octopus's |
| 2 | Teal/sand palette, system font | Design-skill direction |
| 3 | pnpm + Turborepo | Nx (used at work) |
| 4 | Next.js for web and admin | Different admin stack |
| 5 | Tailwind v4 web, StyleSheet mobile | NativeWind, Tamagui, RN Web |
| 6 | Share logic + tokens, not UI | Shared UI package |
| 7 | Firestore | Supabase/Postgres, NestJS API |
| 8 | No backend service | NestJS (REST), closer to their stack |
| 9 | Mock data/auth fallback | Real backend from day one |
| 10 | Fictional hotels, picsum images | Supplier sandbox (Hotelbeds, Amadeus, etc.) |
| 11 | Mock checkout | Stripe test mode (they use Stripe Billing) |
| 12 | Visa-ready booking | EGP + instalments, price-drop, other |
| 13 | USD cents, demo FX | Real FX, EGP-first |
| 14 | Mobile without quiz/sign-in/booking | Full parity |
| 15 | Vitest + Playwright only | Add Maestro/Detox |
| 16 | Firebase Auth via an AuthClient interface | Auth0 free tier (matches their stack) |

---

## 5. Technical gotchas hit while building (save the time next round)
- **LinkedIn and Glassdoor** block plain fetching; open them in Chrome (signed in) and read the DOM.
- **Expo SDK 58** pins `react 19.3.0`, `react-native 0.88.1`, `expo-router ~58.0.32`, `react-native-svg 15.16.0`,
  `react-native-screens ~4.30.1`, `react-native-safe-area-context ~5.11.1`, `expo-image ~58.0.18`.
  Read `node_modules/expo/bundledNativeModules.json`; `expo install` needs network.
- pnpm + React Native needs **`node-linker=hoisted`** and a single React version (pnpm `overrides`).
- TypeScript 7 (Go-native tsc) is out; stayed on **5.9** for Next/Expo compatibility.
- **Next 16:** `useSearchParams()` in a statically generated page must sit inside `<Suspense>`; give it a
  server-rendered fallback so SEO content stays in the HTML.
- **Hermes** (RN): no `crypto.randomUUID`, avoid `structuredClone` in shared code.
- Playwright browsers can't be downloaded in the cloud sandbox (CDN blocked) — run e2e locally or in CI.
- `ffmpeg` in a `while read` loop eats stdin — use `-nostdin`.

## 6. Related prep
- Property Finder HR prep (Senior Fullstack SE, HR call 26 Nov), incl. Glassdoor findings:
  https://claude.ai/artifact/G4EPYZa8JrhpJz6hcfGJyF
