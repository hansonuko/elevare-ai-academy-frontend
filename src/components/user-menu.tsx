"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useMyProfile } from "@/features/profile/hooks";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * The account menu, top-right of every shell's header. Shows the user's uploaded profile
 * photo once set (falls back to email initials) — same ["profile", "me"] query the profile
 * page itself uses, so saving a new photo there updates this instantly, no extra refetch
 * wiring needed. "Profile settings" is dashboard-only: on the admin subdomain,
 * /dashboard/profile is blocked by proxy.ts's host gate (only /admin/*, /login, /auth/* are
 * servable there), so linking to it from the admin shell would just bounce staff back to
 * /admin/courses instead of opening the page.
 */
export function UserMenu({ variant, email }: { variant: "dashboard" | "admin"; email: string }) {
  const router = useRouter();
  const { data: profile } = useMyProfile();
  const initials = email.slice(0, 2).toUpperCase();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="ml-auto rounded-full transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label="Account menu"
        >
          <Avatar size="lg">
            {profile?.avatarUrl && <AvatarImage src={profile.avatarUrl} alt="" />}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 min-w-56">
        <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {variant === "dashboard" && (
          <DropdownMenuItem asChild>
            <Link href="/dashboard/profile">
              <Settings />
              Profile settings
            </Link>
          </DropdownMenuItem>
        )}
        <div className="flex items-center justify-between px-1.5 py-1 text-sm">
          <span>Theme</span>
          <ThemeToggle />
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={handleSignOut}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
