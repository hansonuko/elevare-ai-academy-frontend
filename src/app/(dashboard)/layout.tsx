import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { PageTransition } from "@/components/page-transition";
import { ReferralVerifyBootstrap } from "@/components/referral-verify-bootstrap";
import { UserMenu } from "@/components/user-menu";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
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

  // Keeps the collapsed/expanded choice across visits (shadcn's own sidebar pattern,
  // persisted via a cookie the sidebar component itself writes on toggle).
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <ReferralVerifyBootstrap />
      <AppSidebar variant="dashboard" />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4 sm:px-6">
          <SidebarTrigger />
          <span className="font-display text-base font-semibold tracking-tight md:hidden">
            Elevare <span className="text-primary">AI Academy</span>
          </span>
          <UserMenu variant="dashboard" email={user.email ?? ""} />
        </header>
        <main className="flex-1 px-4 py-6 sm:px-10 sm:py-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
