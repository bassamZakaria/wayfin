# Roadmap

Status: scaffold done 25 Nov 2026. Everything below builds on it.

## Done
- [x] Monorepo, shared packages, mock + Firestore data sources, Firebase + mock auth
- [x] Web: home, search wizard, results + filters, hotel detail (SSG), paywall, checkout, trips, profile, membership, sign-in, onboarding quiz
- [x] Admin: dashboard, hotel list + edit rates, bookings + status
- [x] Mobile: tabs, home carousel, search sheet, results, hotel detail, paywall, trips, profile
- [x] Visa-ready mode (refundable only) + printable embassy confirmation on web
- [x] CI, Firestore rules, seed script

## Done 25 Nov: website phase (MUI, Arabic RTL, backend-driven content, mock LiteAPI supplier, e2e + axe).

## Was: website phase — see docs/superpowers/specs/2026-11-25-website-design.md (MUI, Arabic RTL, supplier connector). Admin (packages, users) is phase 2, mobile (React Native Paper) phase 3.

## Next (in order)
0. [ ] Admin phase: users, bookings, packages (deals) editor writing to the content store; then mobile with React Native Paper on the same /api routes
0. [ ] Redis cache around getSupplier() (rates ~10 min, hotel content ~1 day, in-flight request sharing)
1. [ ] Deploy web + admin to Vercel in mock mode; record the demo (docs/VIDEO.md)
2. [ ] Persist session (plan, quiz) and mock bookings to localStorage / AsyncStorage so demos survive reloads
3. [ ] Mobile: onboarding quiz + sign-in screens (port from web, reuse `@wayfin/core` quiz logic)
4. [ ] Mobile: filters sheet + visa-ready toggle + booking flow + voucher screen
5. [ ] Firebase on native: `initializeAuth` with `getReactNativePersistence(AsyncStorage)`; Google/Apple via expo-auth-session
6. [ ] Stripe Checkout (test mode) for membership via a Cloud Function / Next route handler; webhook sets `plan`
7. [ ] Admin: members list, destinations ordering, promo banner, "make admin" action
8. [ ] Visa: consulate checklist by nationality (from quiz) + "visa refused? cancel free" claim flow
9. [ ] EGP checkout (fixed rate per booking) + valU/instalments placeholder
10. [ ] Price-drop watch on refundable bookings
11. [ ] Tests: RTL component tests for SearchWizard/FiltersSheet; Maestro flow for mobile search → paywall
12. [ ] Lighthouse CI budget (LCP < 2.5s, CLS < 0.1) on home + hotel page
