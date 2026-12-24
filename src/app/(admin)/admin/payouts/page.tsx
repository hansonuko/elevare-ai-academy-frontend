"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useApprovePayout, usePendingPayouts, useRejectPayout } from "@/features/payments/admin-hooks";

function PayoutActions({ id }: { id: string }) {
  const approve = useApprovePayout();
  const reject = useRejectPayout();
  const [reason, setReason] = useState("");
  const isBusy = approve.isPending || reject.isPending;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Rejection reason (optional)"
        className="h-8 w-full text-sm sm:w-56"
      />
      <Button
        size="sm"
        disabled={isBusy}
        onClick={() =>
          approve.mutate(id, {
            onSuccess: (result) => toast.success(`Payout ${result.status}`),
            onError: (err) => toast.error(err.message),
          })
        }
      >
        Approve
      </Button>
      <Button
        size="sm"
        variant="secondary"
        disabled={isBusy}
        onClick={() =>
          reject.mutate(
            { id, reason: reason.trim() || undefined },
            {
              onSuccess: () => toast.success("Payout rejected"),
              onError: (err) => toast.error(err.message),
            },
          )
        }
      >
        Reject
      </Button>
    </div>
  );
}

export default function AdminPayoutsPage() {
  const { data: payouts, isLoading, error } = usePendingPayouts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Payout approval queue</h1>
        <p className="text-sm text-muted-foreground">
          Every withdrawal above the auto-approve ceiling waits here for a decision.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pending payouts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {error && <p className="text-sm text-destructive">{error.message}</p>}
          {payouts?.length === 0 && (
            <p className="text-sm text-muted-foreground">Nothing waiting on approval right now.</p>
          )}
          {payouts?.map((payout) => (
            <div
              key={payout.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0"
            >
              <div>
                <p className="text-sm font-medium">
                  {payout.userEmail ?? "Unknown"} · ₦{payout.amountNgn.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  Requested {new Date(payout.createdAt).toLocaleDateString()}
                </p>
              </div>
              <PayoutActions id={payout.id} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
