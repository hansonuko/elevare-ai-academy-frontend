import { useQuery } from "@tanstack/react-query";
import * as api from "./api";

export function useAuditLogs(targetTable?: string) {
  return useQuery({
    queryKey: ["admin", "audit-logs", targetTable ?? "all"],
    queryFn: () => api.listAuditLogs(targetTable),
  });
}
