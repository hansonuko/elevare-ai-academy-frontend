import { apiFetch } from "@/lib/api";
import type { AuditLogEntry } from "./types";

export function listAuditLogs(targetTable?: string) {
  const query = targetTable ? `?targetTable=${encodeURIComponent(targetTable)}` : "";
  return apiFetch<AuditLogEntry[]>(`/admin/audit-logs${query}`);
}
