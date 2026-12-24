import { createClient } from "@/lib/supabase/server";
import { ContinueLearningBanner, CourseProgressStat } from "./continue-learning-card";
import { ProfileCompletionBanner } from "./profile-completion-banner";
import { DirectReferralsStat } from "./referral-stat";
import { WalletBalanceStat } from "./wallet-stat";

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
          Course progress, referrals, and wallet earnings are all live.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <CourseProgressStat />
        <DirectReferralsStat />
        <WalletBalanceStat />
      </div>

      <ContinueLearningBanner />
      <ProfileCompletionBanner />
    </div>
  );
}
