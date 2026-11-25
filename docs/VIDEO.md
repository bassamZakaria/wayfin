# Demo video script (about 5 minutes)

1. **Intro (20s).** Name, 9+ years full-stack, squad lead on Olympus (white-label real-estate platform).
2. **Grova (60s).** Show the live site, then Lighthouse or PageSpeed on mobile. Talk about SSR/ISR, caching, image
   strategy and the Arabic/RTL handling. Say one number (LCP or the performance score).
3. **Mezan ERP (45s).** AI-agent-built ERP, multi-tenant, live with a paying client. Show one real workflow.
4. **Wayfin, built for this application (2.5 min).**
   - Repo tour: `apps/web`, `apps/mobile`, `apps/admin`, `packages/*`. Explain the shared-logic / platform-UI line (README table).
   - Phone (Expo Go): home → search sheet → results → hotel → "Book now" → paywall.
   - Same flow on web; point out the SSG hotel pages and the RTK Query hooks used by both apps.
   - Admin: change a member rate and watch the saving % update.
   - **Visa-ready mode:** the toggle and the embassy confirmation PDF. Explain why (docs/MARKET.md: Egyptians need hotel
     proof for Schengen, so book early with free cancellation).
   - CI + tests: green run, the Playwright test, the `core` unit tests.
5. **Close (15s).** How you'd work on their team: small PRs, tests, written decisions, Claude Code with review.
