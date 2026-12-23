import { createClient } from "@/lib/supabase/client";

/**
 * Typed fetch wrapper for the backend Worker API. Client-side only (reads the Supabase
 * session via the browser client) — per frontend/CLAUDE.md, TanStack Query owns all server
 * data, so this is the thing TanStack Query hooks call, not something Server Components use
 * directly.
 */
export class ApiError extends Error {
  status: number;
  /** The parsed JSON error body, when the backend sent one (e.g. GET /courses/:slug's 402
   * payment-required payload) — lets a call site branch on structured fields, not just the
   * message string. */
  details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

async function getAccessToken(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  // A FormData body (room file uploads) must never get an explicit Content-Type — the
  // browser sets one itself with the multipart boundary, and overriding it here breaks the
  // backend's ability to parse the body at all.
  const isFormData = init.body instanceof FormData;
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init.body && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    let message = text;
    let details: unknown;
    try {
      const parsed = JSON.parse(text) as { error?: string; message?: string };
      message = parsed.error ?? parsed.message ?? text;
      details = parsed;
    } catch {
      // Hono's default HTTPException response body is plain text, not JSON — fall back to it.
    }
    throw new ApiError(res.status, message || res.statusText, details);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
