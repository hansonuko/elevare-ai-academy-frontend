"use client";

import { useEffect, useRef } from "react";
import { useVerifyReferral } from "@/features/referrals/hooks";

/**
 * Fires once per dashboard load to flip the current user's referral (if any) from
 * `signed_up` to `verified`. Lives here, not in `auth/callback/route.ts`, because that's a
 * Server Component and frontend/CLAUDE.md reserves backend API calls for TanStack Query —
 * the backend endpoint itself is idempotent, so calling it on every load is harmless.
 * Renders nothing.
 */
export function ReferralVerifyBootstrap() {
  const verifyReferral = useVerifyReferral();
  const hasFired = useRef(false);

  useEffect(() => {
    if (hasFired.current) return;
    hasFired.current = true;
    verifyReferral.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
