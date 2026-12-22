"use client";

import { Users } from "lucide-react";
import { StatTile } from "@/components/stat-tile";
import { useMyReferrals } from "@/features/referrals/hooks";

export function DirectReferralsStat() {
  const { data } = useMyReferrals();
  return (
    <StatTile label="Direct referrals" value={data?.teamSize ?? 0} icon={<Users className="size-5" />} />
  );
}
