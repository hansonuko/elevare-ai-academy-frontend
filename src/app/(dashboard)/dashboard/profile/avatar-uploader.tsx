"use client";

import { useRef } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useUploadAvatar } from "@/features/profile/hooks";
import type { Profile } from "@/features/profile/types";

export function AvatarUploader({ profile, email }: { profile: Profile; email: string }) {
  const uploadAvatar = useUploadAvatar();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    uploadAvatar.mutate(file, {
      onError: (err) => toast.error(err.message),
      onSuccess: () => toast.success("Photo updated"),
    });
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar size="lg">
        {profile.avatarUrl && <AvatarImage src={profile.avatarUrl} alt="" />}
        <AvatarFallback>{email.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={uploadAvatar.isPending}
        >
          <Upload className="size-4" />
          {uploadAvatar.isPending ? "Uploading…" : "Change photo"}
        </Button>
        <p className="mt-1 text-xs text-muted-foreground">JPEG, PNG, or WebP. Up to 5MB.</p>
      </div>
    </div>
  );
}
