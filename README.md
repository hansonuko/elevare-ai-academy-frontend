# Elevare AI Academy — Frontend

Next.js dashboard + marketing site for Elevare AI Academy: AI web/app development training
with a referral-driven growth loop and team collaboration rooms.

**Status:** Phase 1 (foundations) done — app shell, design system, and auth UI are in
place and build/lint/typecheck/test green. Not yet connected to a real Supabase project
(see `../docs/08-session-handoff.md` for full current status).

## Stack
- Next.js 16 (App Router) + TypeScript, Turbopack
- Tailwind CSS v4, themed from `src/styles/tokens.css` (mirrors `../design/tokens.css`,
  mapped onto shadcn/ui's variable names — dark mode is the `.dark` class)
- shadcn/ui (copied into `src/components/ui`, restyled — not used as a black-box dependency)
- Framer Motion for motion/animation, `MotionConfig reducedMotion="user"` applied globally
- TanStack Query (server state) + Zustand (reserved for ephemeral client UI state — not
  used yet, nothing needs it until a later phase)
- React Hook Form + Zod for forms/validation
- next-themes for light/dark mode
- Supabase (`@supabase/ssr` + `@supabase/supabase-js`) for Auth, browser + server clients
- Vitest for unit tests

## Getting started
```bash
pnpm install
cp .env.example .env.local   # fill in values — never commit .env.local
pnpm dev
```
Pages render and the design system is fully visible without any env vars set; auth
flows (login/signup/dashboard) need a real Supabase project to actually function.

## Scripts
- `pnpm dev` — local dev server
- `pnpm build` — production build
- `pnpm lint` — ESLint
- `pnpm typecheck` — `next typegen && tsc --noEmit`
- `pnpm test` — Vitest
- `pnpm deploy` — not wired yet (no live Cloudflare Pages project)

## Folder structure
```
src/
├── app/
│   ├── (marketing)/page.tsx     Home page — hero, stat-tile demo, theme toggle
│   ├── (auth)/login, signup     Auth forms (RHF + Zod), referral-code banner on signup
│   ├── (dashboard)/             Guarded layout + placeholder dashboard page
│   └── auth/callback/           Supabase email-verification/magic-link callback route
├── components/                  Shared UI (ui/ = shadcn-derived; motion patterns; providers)
├── features/auth/               Zod schemas + tests (business logic that isn't UI)
├── lib/supabase/                Browser + server Supabase clients
├── proxy.ts                     Next 16's renamed middleware — referral cookie capture +
│                                 session refresh (guarded against missing Supabase env)
└── styles/tokens.css            Design tokens — keep in sync with ../design/tokens.css
```

## Related docs
See the project root `../docs/` — especially `08-session-handoff.md` for current status
and `07-engineering-workflow.md` for the branching/CI model this repo follows.

## License
Proprietary — see `LICENSE`.

