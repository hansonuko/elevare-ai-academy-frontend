"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Completes an admin-initiated impersonation session (features/admin-users).
 *
 * Opened in a new tab with `?token=<tokenHash>` — a direct `supabase.auth.verifyOtp({
 * token_hash, type: 'magiclink' })` call, not a redirect through Supabase's own
 * `/auth/v1/verify` link. That raw-link redirect is what `lib/supabase-admin.ts`'s
 * `generateMagicLink` used to return as `action_link`, and it never actually worked: this
 * app uses PKCE auth (`/auth/callback?code=...`), but an admin-generated link can only ever
 * carry an implicit-flow token in the URL fragment, which nothing here reads. `verifyOtp` is
 * a plain API call instead — the SDK completes the session from its JSON response directly,
 * sidestepping the whole PKCE/implicit mismatch.
 */
export function ImpersonateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const tokenHash = searchParams.get("token");
    if (!tokenHash) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError("Missing impersonation token.");
      return;
    }

    const supabase = createClient();
    supabase.auth.verifyOtp({ token_hash: tokenHash, type: "magiclink" }).then(({ error: verifyError }) => {
      if (verifyError) {
        setError(verifyError.message);
        return;
      }
      router.replace("/dashboard");
    });
  }, [searchParams, router]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <p className="text-sm text-muted-foreground">
        {error ? `Could not sign in: ${error}` : "Signing you in…"}
      </p>
    </div>
  );
}
