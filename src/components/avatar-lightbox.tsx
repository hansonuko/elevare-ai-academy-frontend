"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * An avatar that opens a full-size view of the photo when clicked. Renders a plain,
 * non-interactive Avatar (no lightbox) when there's no photo to show — tapping an initials
 * fallback to "view it in full" wouldn't show anything new.
 */
export function AvatarWithLightbox({
  src,
  alt,
  fallback,
  size = "default",
  className,
}: {
  src: string | null;
  alt: string;
  fallback: string;
  size?: "default" | "sm" | "lg";
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  if (!src) {
    return (
      <Avatar size={size} className={className}>
        <AvatarFallback>{fallback}</AvatarFallback>
      </Avatar>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-label={`View ${alt}'s photo in full`}
      >
        <Avatar size={size} className={className}>
          <AvatarImage src={src} alt="" />
          <AvatarFallback>{fallback}</AvatarFallback>
        </Avatar>
      </button>
      <DialogContent
        className={cn("flex w-auto max-w-[min(90vw,28rem)] items-center justify-center p-1 sm:max-w-[min(90vw,28rem)]")}
        showCloseButton
      >
        <DialogTitle className="sr-only">{alt}&rsquo;s photo</DialogTitle>
        {/* eslint-disable-next-line @next/next/no-img-element -- a remote Cloudinary URL, not a local/optimizable asset */}
        <img src={src} alt={alt} className="max-h-[80vh] w-full rounded-lg object-contain" />
      </DialogContent>
    </Dialog>
  );
}
