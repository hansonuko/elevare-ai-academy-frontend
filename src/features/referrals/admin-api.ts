import { apiFetch } from "@/lib/api";
import type { FlaggedReferral } from "./types";

export function listFlaggedReferrals() {
  return apiFetch<FlaggedReferral[]>("/admin/referrals/flagged");
}

export function clearFraudFlag(id: string) {
  return apiFetch<void>(`/admin/referrals/${id}/clear-fraud`, { method: "PATCH" });
}
