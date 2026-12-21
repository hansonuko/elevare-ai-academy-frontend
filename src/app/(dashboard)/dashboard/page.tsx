import { Users, Wallet } from "lucide-react";
import { StatTile } from "@/components/stat-tile";
import { createClient } from "@/lib/supabase/server";
import { ContinueLearningBanner, CourseProgressStat } from "./continue-learning-card";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const firstName =
    (user?.user_metadata?.full_name as string | undefined)?.split(" ")[0] ?? "there";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Welcome back, {firstName}
        </h1>
        <p className="text-sm text-muted-foreground">
          Course progress is live as of Phase 2 — referrals and wallet data land in Phases
          3–4.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <CourseProgressStat />
        <StatTile label="Direct referrals" value={0} icon={<Users className="size-5" />} />
        <StatTile label="Wallet balance" value={0} prefix="₦" accent="gold" icon={<Wallet className="size-5" />} />
      </div>

      <ContinueLearningBanner />
    </div>
  );
}
