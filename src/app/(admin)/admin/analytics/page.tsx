"use client";

import { TrendingUp, Users, Wallet, GraduationCap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatTile } from "@/components/stat-tile";
import { useAnalytics } from "@/features/admin-analytics/hooks";
import { BarChart } from "./bar-chart";

export default function AdminAnalyticsPage() {
  const { data, isLoading, error } = useAnalytics();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Platform analytics</h1>
        <p className="text-sm text-muted-foreground">Signups, conversion, revenue, and payout volume.</p>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Revenue" value={data.revenueNgn} prefix="₦" accent="gold" icon={<TrendingUp className="size-5" />} />
            <StatTile label="Payout volume" value={data.payoutVolumeNgn} prefix="₦" icon={<Wallet className="size-5" />} />
            <StatTile label="Paid referrals" value={data.referralFunnel.paid} icon={<Users className="size-5" />} />
            <StatTile
              label="Certificates issued"
              value={data.courseCompletion.certificatesIssued}
              icon={<GraduationCap className="size-5" />}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Signups — last 30 days</CardTitle>
              </CardHeader>
              <CardContent>
                {data.signupsByDay.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No signups in this window.</p>
                ) : (
                  <BarChart
                    valueLabel="Signups"
                    data={data.signupsByDay.map((d) => ({
                      label: new Date(d.day).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
                      value: d.count,
                    }))}
                  />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Referral funnel</CardTitle>
              </CardHeader>
              <CardContent>
                <BarChart
                  valueLabel="Referrals"
                  data={[
                    { label: "Signed up", value: data.referralFunnel.signedUp, colorVar: "var(--chart-2)" },
                    { label: "Verified", value: data.referralFunnel.verified, colorVar: "var(--chart-3)" },
                    { label: "Paid", value: data.referralFunnel.paid, colorVar: "var(--chart-4)" },
                  ]}
                />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Course completion</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {data.courseCompletion.certificatesIssued.toLocaleString()} certificate
                {data.courseCompletion.certificatesIssued === 1 ? "" : "s"} issued across{" "}
                {data.courseCompletion.paidEnrollments.toLocaleString()} paid enrollment
                {data.courseCompletion.paidEnrollments === 1 ? "" : "s"}
                {data.courseCompletion.paidEnrollments > 0 &&
                  ` — a ${Math.round(
                    (data.courseCompletion.certificatesIssued / data.courseCompletion.paidEnrollments) * 100,
                  )}% completion rate.`}
              </p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
