"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useClearFraudFlag, useFlaggedReferrals } from "@/features/referrals/admin-hooks";

function ClearFraudButton({ id }: { id: string }) {
  const clearFraud = useClearFraudFlag();
  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={clearFraud.isPending}
      onClick={() =>
        clearFraud.mutate(id, {
          onSuccess: () => toast.success("Fraud flag cleared"),
          onError: (err) => toast.error(err.message),
        })
      }
    >
      Clear fraud flag
    </Button>
  );
}

export default function AdminReferralsPage() {
  const { data: flagged, isLoading, error } = useFlaggedReferrals();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Referral fraud queue</h1>
        <p className="text-sm text-muted-foreground">
          Every flagged referral surfaces here before any future commission is released.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Flagged referrals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {error && <p className="text-sm text-destructive">{error.message}</p>}
          {flagged?.length === 0 && (
            <p className="text-sm text-muted-foreground">Nothing flagged right now.</p>
          )}
          {flagged?.map((referral) => (
            <div
              key={referral.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0"
            >
              <div>
                <p className="text-sm">
                  <span className="font-medium">{referral.referredEmail ?? "Unknown"}</span>
                  {" referred by "}
                  <span className="font-medium">{referral.referrerEmail ?? "Unknown"}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {referral.fraudReason} · code {referral.codeUsed} · IP {referral.ip ?? "unknown"} ·{" "}
                  {new Date(referral.createdAt).toLocaleDateString()}
                </p>
              </div>
              <ClearFraudButton id={referral.id} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
