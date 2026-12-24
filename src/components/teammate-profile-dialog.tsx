"use client";

import { useState, type ReactNode } from "react";
import { AvatarWithLightbox } from "@/components/avatar-lightbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTeammateProfile } from "@/features/referrals/hooks";
import { EDUCATION_LEVEL_LABELS, GENDER_LABELS, OCCUPATION_LABELS } from "@/features/profile/labels";

/**
 * Wraps `trigger` with a dialog showing a teammate's fuller profile — bio, gender, location,
 * education, occupation, and (only if they've opted in) phone. Only fetches once actually
 * opened (see useTeammateProfile's `enabled` arg), not eagerly for every row in a list.
 */
export function TeammateProfileDialog({ userId, trigger }: { userId: string; trigger: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { data: profile, isLoading, error } = useTeammateProfile(userId, open);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{profile?.name ?? "Profile"}</DialogTitle>
        </DialogHeader>

        {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {error && <p className="text-sm text-destructive">{error.message}</p>}

        {profile && (
          <div className="space-y-4">
            <AvatarWithLightbox
              src={profile.avatarUrl}
              alt={profile.name}
              fallback={profile.name.slice(0, 2).toUpperCase()}
              size="lg"
            />

            {profile.bio && <p className="text-sm">{profile.bio}</p>}

            {!profile.bio &&
              !profile.gender &&
              !profile.country &&
              !profile.state &&
              !profile.educationLevel &&
              !profile.occupation &&
              !profile.phone && (
                <p className="text-sm text-muted-foreground">This teammate hasn&rsquo;t filled in their profile yet.</p>
              )}

            <div className="grid gap-3 text-sm sm:grid-cols-2">
              {profile.gender && (
                <div>
                  <p className="text-muted-foreground">Gender</p>
                  <p className="font-medium">{GENDER_LABELS[profile.gender]}</p>
                </div>
              )}
              {profile.occupation && (
                <div>
                  <p className="text-muted-foreground">Occupation</p>
                  <p className="font-medium">{OCCUPATION_LABELS[profile.occupation]}</p>
                </div>
              )}
              {(profile.country || profile.state) && (
                <div>
                  <p className="text-muted-foreground">Location</p>
                  <p className="font-medium">{[profile.state, profile.country].filter(Boolean).join(", ")}</p>
                </div>
              )}
              {profile.educationLevel && (
                <div>
                  <p className="text-muted-foreground">Education</p>
                  <p className="font-medium">{EDUCATION_LEVEL_LABELS[profile.educationLevel]}</p>
                </div>
              )}
              {profile.phone && (
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium">{profile.phone}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
