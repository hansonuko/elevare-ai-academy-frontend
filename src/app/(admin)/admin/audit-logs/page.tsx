"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuditLogs } from "@/features/admin-audit-logs/hooks";

const TARGET_TABLES = ["payout_requests", "wallets", "auth.users", "support_tickets"];

export default function AdminAuditLogsPage() {
  const [targetTable, setTargetTable] = useState<string | undefined>(undefined);
  const { data: logs, isLoading, error } = useAuditLogs(targetTable);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Audit log</h1>
        <p className="text-sm text-muted-foreground">
          Every admin financial/account action, append-only.
        </p>
      </div>

      <Select
        value={targetTable ?? "all"}
        onValueChange={(value) => setTargetTable(value === "all" ? undefined : value)}
      >
        <SelectTrigger className="w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All tables</SelectItem>
          {TARGET_TABLES.map((table) => (
            <SelectItem key={table} value={table}>
              {table}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {logs?.length === 0 && <p className="text-sm text-muted-foreground">No audit log entries.</p>}

      <div className="space-y-2">
        {logs?.map((log) => (
          <Card key={log.id}>
            <CardContent className="space-y-1 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">{log.action}</p>
                <p className="text-xs text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</p>
              </div>
              <p className="text-xs text-muted-foreground">
                {log.actorEmail ?? "System"} → {log.targetTable} ({log.targetId})
              </p>
              {log.reason && <p className="text-xs text-muted-foreground">Reason: {log.reason}</p>}
              {(log.beforeJson != null || log.afterJson != null) && (
                <p className="font-mono text-xs break-all text-muted-foreground">
                  {JSON.stringify(log.beforeJson)} → {JSON.stringify(log.afterJson)}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
