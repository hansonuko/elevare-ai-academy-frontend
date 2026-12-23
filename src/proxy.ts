import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const REFERRAL_COOKIE = "elevare_ref";
const REFERRAL_COOKIE_MAX_AGE_DAYS = 30;

// The admin dashboard's dedicated subdomain (see docs/08-session-handoff.md) — visiting its
// root should land directly in the admin panel rather than the marketing homepage. There is
// no /admin index page (only /admin/<section>), so this rewrites to the same page the admin
// layout's own logo link treats as home. Every other /admin/* path behaves identically here.
const ADMIN_SUBDOMAIN_HOST = "dashsff.elevareaiacademy.online";

/**
 * Runs on every request. Three jobs:
 *  1. Refresh the Supabase session cookie (required by @supabase/ssr).
 *  2. First-touch referral attribution: if `?ref=CODE` is present and no referral
 *     cookie exists yet, stamp one. Later clicks never overwrite an existing referral —
 *     the first link a visitor used is the one that gets credited at signup.
 *  3. On the admin subdomain, rewrite `/` to `/admin/courses` so the dashboard's (admin)
 *     layout guard (auth/role redirect) still runs normally — this is a rewrite, not a
 *     redirect, so the subdomain's URL bar never changes.
 *
 * This only captures the referral code. Validating it and assigning the actual referral
 * record happens server-side in the backend at signup — see backend/CLAUDE.md.
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function proxy(request: NextRequest) {
  const isAdminSubdomainRoot =
    request.nextUrl.hostname === ADMIN_SUBDOMAIN_HOST && request.nextUrl.pathname === "/";
  const buildResponse = () =>
    isAdminSubdomainRoot
      ? NextResponse.rewrite(new URL("/admin/courses", request.url), { request })
      : NextResponse.next({ request });

  let response = buildResponse();

  // Supabase isn't configured yet at this stage of the build (no live project — see
  // docs/03-build-phases.md Phase 0b). Skip session refresh rather than 500 on every
  // request; referral-cookie capture below still works without it.
  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = buildResponse();
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    });

    await supabase.auth.getUser();
  }

  const refCode = request.nextUrl.searchParams.get("ref");
  const hasExistingReferral = request.cookies.has(REFERRAL_COOKIE);

  if (refCode && !hasExistingReferral) {
    response.cookies.set(REFERRAL_COOKIE, refCode, {
      maxAge: REFERRAL_COOKIE_MAX_AGE_DAYS * 24 * 60 * 60,
      path: "/",
      sameSite: "lax",
    });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
