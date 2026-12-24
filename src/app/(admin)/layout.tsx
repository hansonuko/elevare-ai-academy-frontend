import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { PageTransition } from "@/components/page-transition";
import { UserMenu } from "@/components/user-menu";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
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

  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar variant="admin" />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4 sm:px-6">
          <SidebarTrigger />
          <span className="font-display text-base font-semibold tracking-tight md:hidden">
            Elevare <span className="text-primary">Admin</span>
          </span>
          <UserMenu variant="admin" email={user.email ?? ""} />
        </header>
        <main className="flex-1 px-4 py-6 sm:px-10 sm:py-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
