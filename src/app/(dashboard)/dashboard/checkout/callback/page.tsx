import { Suspense } from "react";
import { CheckoutCallbackContent } from "./callback-content";

export default function CheckoutCallbackPage() {
  return (
    <div className="mx-auto max-w-md">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        <CheckoutCallbackContent />
      </Suspense>
    </div>
  );
}
