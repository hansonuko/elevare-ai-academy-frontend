import { apiFetch } from "@/lib/api";
import type { PlatformAnalytics } from "./types";

export function getAnalytics() {
  return apiFetch<PlatformAnalytics>("/admin/analytics");
}
