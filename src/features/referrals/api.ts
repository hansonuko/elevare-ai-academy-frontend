import { apiFetch } from "@/lib/api";
import type { ReferralSummary, TeamMember, VerifyReferralResult } from "./types";

export function getMyReferrals() {
  return apiFetch<ReferralSummary>("/referrals/me");
}

export function getTeam() {
  return apiFetch<TeamMember[]>("/referrals/team");
}

export function verifyReferral() {
  return apiFetch<VerifyReferralResult>("/referrals/verify", { method: "POST" });
}
