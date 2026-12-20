# Elevare AI Academy — Frontend

Next.js dashboard + marketing site for Elevare AI Academy: AI web/app development training
with a referral-driven growth loop and team collaboration rooms.

**Status:** scaffold stage — no app code yet, pending founder review of the overall plan in
the sibling `docs/` and `design/` folders at the project root.

## Stack
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4, themed from `../design/tokens.css`
- shadcn/ui (restyled, not used as-is) for base components
- Framer Motion for motion/animation
- TanStack Query (server state) + Zustand (light client state)
- React Hook Form + Zod for forms/validation
- next-themes for light/dark mode
- Supabase JS client (Auth + Realtime + Storage) for direct browser use where appropriate
- Deployed on **Cloudflare Pages** via `@cloudflare/next-on-pages`

## Getting started (once scaffolded in Phase 1)
```bash
pnpm install
cp .env.example .env.local   # fill in values — never commit .env.local
pnpm dev
```

## Scripts (planned)
- `pnpm dev` — local dev server
- `pnpm build` — production build
- `pnpm lint` — ESLint
- `pnpm typecheck` — tsc --noEmit
- `pnpm test` — Vitest (unit) / Playwright (e2e)
- `pnpm deploy` — build + deploy to Cloudflare Pages

## Folder structure (planned)
```
src/
├── app/                 Route groups: (marketing), (dashboard), (admin), api/ (route handlers if needed)
├── components/          Shared UI components (shadcn-derived)
├── features/            Feature-sliced modules (referrals, wallet, rooms, courses)
├── lib/                 API client, Supabase client, utils
├── hooks/
└── styles/
    └── tokens.css       Symlinked/copied from ../design/tokens.css — do not fork it
```

## Related docs
See the project root `../docs/` for the full blueprint, architecture, build phases, and
security/compliance notes, and `../design/tokens.md` for the full design system rationale.

## License
Proprietary — see `LICENSE`.
