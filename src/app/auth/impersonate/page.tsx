import { Suspense } from "react";
import { ImpersonateContent } from "./impersonate-content";

export default function ImpersonatePage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading…</p>}>
      <ImpersonateContent />
    </Suspense>
  );
}
