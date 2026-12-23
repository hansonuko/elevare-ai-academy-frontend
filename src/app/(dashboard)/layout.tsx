import { redirect } from "next/navigation";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/sign-out-button";
import { ReferralVerifyBootstrap } from "@/components/referral-verify-bootstrap";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-full flex-col">
      <ReferralVerifyBootstrap />
      <header className="flex items-center justify-between border-b border-border px-6 py-4 sm:px-10">
        <Link href="/dashboard" className="font-display text-xl font-semibold tracking-tight">
          Elevare <span className="text-primary">AI Academy</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/referrals" className="text-sm text-muted-foreground hover:text-foreground">
            Referrals
          </Link>
          <Link href="/dashboard/wallet" className="text-sm text-muted-foreground hover:text-foreground">
            Wallet
          </Link>
          <Link href="/dashboard/rooms" className="text-sm text-muted-foreground hover:text-foreground">
            Rooms
          </Link>
          <Link href="/dashboard/support" className="text-sm text-muted-foreground hover:text-foreground">
            Support
          </Link>
          <ThemeToggle />
          <SignOutButton />
        </div>
      </header>
      <main className="flex-1 px-6 py-8 sm:px-10">{children}</main>
    </div>
  );
}
