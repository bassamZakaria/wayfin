# Agent guide (Claude Code / T3 Code / Codex)

Read README.md, docs/FINDINGS.md (decisions still open!), docs/SPEC.md and docs/ROADMAP.md first. Pick the next unchecked item in ROADMAP.md.

## Rules
- pnpm only. Node 22. Run `pnpm typecheck && pnpm test` before every commit; `pnpm build` before a PR.
- Strict TypeScript. No `any`, no non-null `!` except on seed lookups that tests cover.
- Business logic goes in `packages/core` with a Vitest test. Apps stay thin.
- All data access goes through RTK Query (`packages/api`). Hotel search, prices and CMS content go through `backendApi`
  (an endpoint plus a route under `apps/web/src/app/api`). User data (bookings, profile) goes through `wayfinApi`: add a
  `DataSource` method and implement it in both `mockDataSource.ts` and `firestoreDataSource.ts`.
- The membership plan comes from `GET /api/session`; read it with `usePlan()`, never copy it into Redux.
- Validate anything that crosses a boundary with the zod schemas in `packages/types`.
- Colors and spacing only from `packages/ui` tokens. If you change `tokens.ts`, update `theme.css` (a test checks).
- Web: Server Components for SEO pages; `"use client"` only where needed; WCAG 2.2 AA (labels, focus, contrast,
  keyboard). Mobile: accessibilityLabel/Role on every Pressable.
- Brand is **Wayfin** with **Finn** the whale. Do not copy another company's name, logo, mascot or copy.
- Expo: keep versions aligned with `expo/bundledNativeModules.json`; React is pinned to 19.3.0 via pnpm overrides.
- Small PRs, one feature each, with a short plain-English description.
