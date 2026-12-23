"use client";

import { Wallet } from "lucide-react";
import { StatTile } from "@/components/stat-tile";
import { useWallet } from "@/features/payments/hooks";

export function WalletBalanceStat() {
  const { data } = useWallet();
  return (
    <StatTile
      label="Wallet balance"
      value={data?.availableBalanceNgn ?? 0}
      prefix="₦"
      accent="gold"
      icon={<Wallet className="size-5" />}
    />
  );
}
