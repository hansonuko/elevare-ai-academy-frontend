import { redirect } from "next/navigation";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/sign-out-button";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Role lives in app_metadata, set by us — never a user-controlled claim (same rule as
  // the backend's JWT check in backend/src/middleware/auth.ts).
  const role = (user.app_metadata as { role?: string } | undefined)?.role;
  if (role !== "admin" && role !== "super_admin") {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex items-center justify-between border-b border-border px-6 py-4 sm:px-10">
        <Link href="/admin/courses" className="font-display text-xl font-semibold tracking-tight">
          Elevare <span className="text-primary">Admin</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/admin/referrals" className="text-sm text-muted-foreground hover:text-foreground">
            Referrals
          </Link>
          <Link href="/admin/payouts" className="text-sm text-muted-foreground hover:text-foreground">
            Payouts
          </Link>
          <Link href="/admin/users" className="text-sm text-muted-foreground hover:text-foreground">
            Users
          </Link>
          <Link href="/admin/rooms" className="text-sm text-muted-foreground hover:text-foreground">
            Rooms
          </Link>
          <Link href="/admin/support" className="text-sm text-muted-foreground hover:text-foreground">
            Support
          </Link>
          <Link href="/admin/analytics" className="text-sm text-muted-foreground hover:text-foreground">
            Analytics
          </Link>
          <Link href="/admin/audit-logs" className="text-sm text-muted-foreground hover:text-foreground">
            Audit Logs
          </Link>
          <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
            Back to dashboard
          </Link>
          <ThemeToggle />
          <SignOutButton />
        </div>
      </header>
      <main className="flex-1 px-6 py-8 sm:px-10">{children}</main>
    </div>
  );
}
