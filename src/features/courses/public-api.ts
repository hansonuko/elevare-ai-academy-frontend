import type { Course } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

/**
 * Server-side fetch for the unauthenticated public catalog (`GET /courses`). Deliberately
 * doesn't go through `lib/api.ts`'s `apiFetch` — that wrapper reads the browser Supabase
 * client for a session token, which isn't available in a Server Component. This endpoint
 * needs no token at all (see backend/src/routes/courses.ts).
 *
 * This page is statically generated, so a thrown error here fails the production build, not
 * just a single request. Same guard philosophy as `src/proxy.ts` and the Turnstile
 * placeholder: when the real API isn't reachable yet (no `NEXT_PUBLIC_API_BASE_URL`, backend
 * not deployed), render an empty catalog instead of crashing the build.
 */
export async function listPublicCourses(): Promise<Course[]> {
  if (!API_BASE_URL) {
    console.warn(
      "NEXT_PUBLIC_API_BASE_URL is not set — public course catalog will render empty.",
    );
    return [];
  }

  try {
    const res = await fetch(`${API_BASE_URL}/courses`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) {
      throw new Error(`Backend responded with ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.error("Failed to load public course catalog", err);
    return [];
  }
}
