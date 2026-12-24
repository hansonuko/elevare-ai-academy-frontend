"use client";

import { ProgressRing } from "@/components/progress-ring";
import { useMyProfile } from "@/features/profile/hooks";
import { AvatarUploader } from "./avatar-uploader";
import { ProfileForm } from "./profile-form";

export function ProfilePageClient({ email }: { email: string }) {
  const { data: profile, isLoading, error } = useMyProfile();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">Your profile</h1>
          <p className="text-sm text-muted-foreground">
            Tell us a bit more about yourself. Everything here is optional.
          </p>
        </div>
        {profile && <ProgressRing percent={profile.completionPercent} />}
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}

      {profile && (
        <div className="space-y-6">
          <AvatarUploader profile={profile} email={email} />
          <ProfileForm profile={profile} />
        </div>
      )}
    </div>
  );
}
