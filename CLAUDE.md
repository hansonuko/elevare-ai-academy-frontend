# CLAUDE.md — Elevare AI Academy Frontend

Next.js (App Router) + TypeScript dashboard & marketing site. Read the project root's
`CLAUDE.md` and `docs/` first — this file only covers frontend-specific conventions.

## Stack & conventions
- **Framework:** Next.js 15 App Router, TypeScript strict mode. Server Components by
  default; `"use client"` only where interactivity/animation/state requires it.
- **Styling:** Tailwind CSS v4. Tailwind theme colors are mapped 1:1 to the CSS variables in
  `src/styles/tokens.css` (copied from `../design/tokens.css` — keep them in sync, the
  design folder is the source of truth). **Never hardcode a hex color in a component or
  Tailwind class** — always use a semantic token (`bg-brand-primary`, `text-text-muted`,
  etc.) so light/dark mode stay correct automatically.
- **Components:** shadcn/ui components are copied into `src/components/ui`, then restyled
  to the maroon/gold system — they are not a black-box dependency, feel free to edit them.
- **Motion:** Framer Motion. Reuse the three signature patterns from `design/tokens.md`
  (count-up stats, stagger-in lists, page transitions) rather than inventing new motion
  languages per screen. Every animation must respect `prefers-reduced-motion`.
- **Theme:** `next-themes` with its default `attribute="class"` strategy (`.dark` on
  `<html>`), matching both `tokens.css` and shadcn/ui's generated `dark:` variants. Default
  to system preference; manual toggle persisted.
- **Data fetching:** TanStack Query for all server data; Zustand only for ephemeral client
  UI state (modal open/closed, wizard step) — never for server data or money values.
- **Forms:** React Hook Form + Zod. Zod schemas for anything that also validates
  server-side should mirror the backend's schema shape (see backend `CLAUDE.md`).
- **Auth:** Supabase Auth via `@supabase/ssr` for cookie-based sessions in Next.js. Never
  read/write Supabase service-role keys from the frontend — anon key only.

## Money & referral display rules (important)
- The frontend **never computes** wallet balances, commission amounts, or fee splits. It
  only renders numbers returned by the backend API. If a screen needs a derived number not
  already returned, ask the backend to compute and return it — don't replicate business
  logic client-side, even for display purposes.
- Referral links are generated from a code the backend assigns; the frontend only formats
  the share URL, it doesn't generate the code.

## File organization
- `src/app/(marketing)/...` — public, SEO-relevant, statically generated where possible.
- `src/app/(dashboard)/...` — authenticated student app.
- `src/app/(admin)/...` — authenticated admin panel, separate layout/guard.
- `src/features/<domain>/` — feature-sliced (e.g. `features/referrals`, `features/wallet`,
  `features/rooms`, `features/courses`), each with its own components/hooks/api calls.
- `src/lib/` — Supabase client, API client (typed fetch wrapper), generic utils.

## Commands
`pnpm dev` / `pnpm build` / `pnpm lint` / `pnpm typecheck` / `pnpm test` — see `README.md`.

## Before opening a PR
- Run lint + typecheck + unit tests.
- Verify the screen in both light and dark mode.
- Verify mobile viewport (375px) and reduced-motion.
- Never commit `.env.local` or any Supabase/Cloudinary/Resend key.
