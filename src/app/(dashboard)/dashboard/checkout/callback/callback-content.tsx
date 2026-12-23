"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useVerifyEnrollment } from "@/features/payments/hooks";

/**
 * Paystack redirects here after Checkout (see backend/src/routes/enrollments.ts's
 * `callbackUrl`), appending `?reference=...&trxref=...` to whatever we passed. This page is
 * purely a status display — the webhook (not this page, and not the visitor's browser) is
 * the only thing that ever actually marks the enrollment paid, per backend/CLAUDE.md. A
 * visitor who closes the tab before this loads has still paid; nothing here is load-bearing.
 */
export function CheckoutCallbackContent() {
  const params = useSearchParams();
  const reference = params.get("reference") ?? params.get("trxref") ?? "";
  const { data, isLoading, error } = useVerifyEnrollment(reference);

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
        {isLoading && <p className="text-sm text-muted-foreground">Confirming your payment…</p>}

        {error && (
          <>
            <XCircle className="size-10 text-destructive" />
            <p className="text-sm text-muted-foreground">
              We couldn&rsquo;t confirm this payment right now. If you were charged, your
              access will unlock automatically within a few minutes.
            </p>
          </>
        )}

        {data?.status === "success" && (
          <>
            <CheckCircle2 className="size-10 text-primary" />
            <p className="font-display text-lg font-semibold tracking-tight">Payment successful</p>
            <p className="text-sm text-muted-foreground">
              Your course access is unlocking now — this can take a moment to reflect.
            </p>
          </>
        )}

        {data && data.status !== "success" && (
          <>
            <Clock className="size-10 text-muted-foreground" />
            <p className="font-display text-lg font-semibold tracking-tight">Payment {data.status}</p>
            <p className="text-sm text-muted-foreground">
              If this doesn&rsquo;t update shortly, contact support with reference {data.reference}.
            </p>
          </>
        )}

        <Button asChild>
          <Link href="/dashboard/courses">Back to courses</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
