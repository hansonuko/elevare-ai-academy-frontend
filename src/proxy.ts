import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const REFERRAL_COOKIE = "elevare_ref";
const REFERRAL_COOKIE_MAX_AGE_DAYS = 30;

// The admin dashboard's dedicated subdomain (see docs/08-session-handoff.md) — staff only,
// never the public marketing site or a student's own dashboard, even for a student who is
// legitimately logged in. Only /admin/*, /login, and /auth/* (session-completing routes) are
// servable here; everything else bounces off this host entirely, to the public app domain
// below, rather than redirecting within the same host — a same-host redirect back toward
// /dashboard would loop forever against the (admin) layout's own "not staff → /dashboard"
// kickout (frontend/src/app/(admin)/layout.tsx).
const ADMIN_SUBDOMAIN_HOST = "dashsff.elevareaiacademy.online";
const PUBLIC_APP_HOST = "elevareaiacademy.online";

function isAllowedOnAdminSubdomain(pathname: string): boolean {
  return pathname === "/login" || pathname.startsWith("/admin") || pathname.startsWith("/auth/");
}

/**
 * Runs on every request. Three jobs:
 *  1. Refresh the Supabase session cookie (required by @supabase/ssr) and read the caller's
 *     role from it, needed for job 3 below.
 *  2. First-touch referral attribution: if `?ref=CODE` is present and no referral
 *     cookie exists yet, stamp one. Later clicks never overwrite an existing referral —
 *     the first link a visitor used is the one that gets credited at signup.
 *  3. Gate the admin subdomain (see the constant above): a staff member (admin/super_admin)
 *     visiting a non-admin path there is redirected to `/admin/courses` on the *same* host;
 *     anyone else (anonymous or a student) is redirected to the identical path on the public
 *     app domain instead — the admin subdomain never renders student- or visitor-facing
 *     content for anyone, regardless of auth state.
 *
 * This only captures the referral code. Validating it and assigning the actual referral
 * record happens server-side in the backend at signup — see backend/CLAUDE.md.
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function proxy(request: NextRequest) {
  const { hostname, pathname, search } = request.nextUrl;

  let pendingCookies: { name: string; value: string; options?: Record<string, unknown> }[] = [];
  let role: string | undefined;

  // Supabase isn't configured yet at this stage of the build (no live project — see
  // docs/03-build-phases.md Phase 0b). Skip session refresh rather than 500 on every
  // request; referral-cookie capture and the admin-subdomain gate below still work (the
  // gate just treats every caller as non-staff until a real session exists).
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
          pendingCookies = cookiesToSet;
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();
    role = (user?.app_metadata as { role?: string } | undefined)?.role;
  }

  const isAdminSubdomain = hostname === ADMIN_SUBDOMAIN_HOST;
  const isStaff = role === "admin" || role === "super_admin";

  let response: NextResponse;
  if (isAdminSubdomain && !isAllowedOnAdminSubdomain(pathname)) {
    response = isStaff
      ? NextResponse.redirect(new URL("/admin/courses", request.url))
      : NextResponse.redirect(new URL(`${pathname}${search}`, `https://${PUBLIC_APP_HOST}`));
  } else {
    response = NextResponse.next({ request });
  }

  for (const { name, value, options } of pendingCookies) {
    response.cookies.set(name, value, options);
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
