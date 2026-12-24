"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/progress-ring";
import { useMyProfile } from "@/features/profile/hooks";

/** Shows until the profile hits 100% complete, then disappears — no persistent "dismiss"
 * state, since the real signal to stop nudging is actually finishing the profile. */
export function ProfileCompletionBanner() {
  const { data: profile } = useMyProfile();

  if (!profile || profile.completionPercent >= 100) {
    return null;
  }

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ProgressRing percent={profile.completionPercent} />
          <div>
            <p className="text-sm text-muted-foreground">Finish setting up your profile</p>
            <p className="font-display text-lg font-semibold tracking-tight">
              {profile.completionPercent}% complete
            </p>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link href="/dashboard/profile">Complete profile</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
