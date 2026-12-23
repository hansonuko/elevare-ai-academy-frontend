"use client";

import { Wallet as WalletIcon, Clock, TrendingUp } from "lucide-react";
import { StatTile } from "@/components/stat-tile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWallet, useWalletTransactions } from "@/features/payments/hooks";
import { WithdrawForm } from "./withdraw-form";

const TRANSACTION_LABELS: Record<string, string> = {
  referral_commission: "Referral commission",
  withdrawal: "Withdrawal",
  enrollment_payment: "Enrollment payment",
  internal_transfer: "Internal transfer",
  adjustment: "Adjustment",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  available: "Available",
  completed: "Completed",
  failed: "Failed",
  reversed: "Reversed",
};

export default function WalletPage() {
  const { data: wallet, isLoading, error } = useWallet();
  const { data: transactions } = useWalletTransactions();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Wallet</h1>
        <p className="text-sm text-muted-foreground">
          Referral earnings post as Pending, then become Available once the refund window closes.
        </p>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}

      {wallet && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatTile
              label="Available"
              value={wallet.availableBalanceNgn}
              prefix="₦"
              accent="gold"
              icon={<WalletIcon className="size-5" />}
            />
            <StatTile
              label="Pending"
              value={wallet.pendingBalanceNgn}
              prefix="₦"
              icon={<Clock className="size-5" />}
            />
            <StatTile
              label="Lifetime earned"
              value={wallet.lifetimeEarnedNgn}
              prefix="₦"
              icon={<TrendingUp className="size-5" />}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Withdraw to bank account</CardTitle>
              </CardHeader>
              <CardContent>
                <WithdrawForm availableBalanceNgn={wallet.availableBalanceNgn} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Transaction history</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {(!transactions || transactions.length === 0) && (
                  <p className="text-sm text-muted-foreground">No wallet activity yet.</p>
                )}
                {transactions?.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{TRANSACTION_LABELS[tx.type] ?? tx.type}</p>
                      <p className="text-xs text-muted-foreground">
                        {STATUS_LABELS[tx.status] ?? tx.status} · {new Date(tx.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="font-display text-sm tabular-nums">
                      ₦{tx.amount_ngn.toLocaleString()}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
