"use client";

import { useState } from "react";
import { Check, Copy, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatTile } from "@/components/stat-tile";
import { useMyReferrals, useTeam } from "@/features/referrals/hooks";
import type { ReferralStatus } from "@/features/referrals/types";

const STATUS_LABELS: Record<ReferralStatus, string> = {
  signed_up: "Signed up",
  verified: "Verified",
  paid: "Paid",
};

function CopyLinkButton({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success("Referral link copied");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button variant="secondary" onClick={handleCopy} className="shrink-0">
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      {copied ? "Copied" : "Copy link"}
    </Button>
  );
}

function ShareLinks({ link }: { link: string }) {
  const message = `Join me on Elevare AI Academy and start learning AI web & app development: ${link}`;
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(message)}` },
    {
      label: "Twitter / X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`,
    },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {links.map((l) => (
        <Button key={l.label} variant="outline" size="sm" asChild>
          <a href={l.href} target="_blank" rel="noopener noreferrer">
            Share on {l.label}
          </a>
        </Button>
      ))}
    </div>
  );
}

export default function ReferralsPage() {
  const { data, isLoading, error } = useMyReferrals();
  const { data: team } = useTeam();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Referrals</h1>
        <p className="text-sm text-muted-foreground">
          Share your link, track your downline, and see who&rsquo;s making progress.
        </p>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}

      {data && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your referral link</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Input value={data.referralLink} readOnly className="max-w-md" />
                <CopyLinkButton link={data.referralLink} />
              </div>
              <ShareLinks link={data.referralLink} />
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-3">
            <StatTile label="Signed up" value={data.funnel.signedUp} icon={<Users className="size-5" />} />
            <StatTile label="Verified" value={data.funnel.verified} icon={<Users className="size-5" />} />
            <StatTile label="Paid" value={data.funnel.paid} accent="gold" icon={<Users className="size-5" />} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Direct referrals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {data.directReferrals.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No one has signed up with your link yet. Share it above to get started.
                </p>
              )}
              {data.directReferrals.map((referral) => (
                <div
                  key={referral.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0"
                >
                  <span className="text-sm">{referral.referredEmail ?? "Unknown"}</span>
                  <span className="text-xs text-muted-foreground">
                    {STATUS_LABELS[referral.status]} · {new Date(referral.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Branch team</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {(!team || team.length === 0) && (
                <p className="text-sm text-muted-foreground">
                  Your branch team will show up here once your referrals sign up.
                </p>
              )}
              {team?.map((member) => (
                <div
                  key={member.referredUserId}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0"
                >
                  <span className="text-sm">{member.referredEmail ?? "Unknown"}</span>
                  <span className="text-xs text-muted-foreground">
                    {member.lessonsCompleted} lesson{member.lessonsCompleted === 1 ? "" : "s"} completed
                    {member.lastActiveAt &&
                      ` · last active ${new Date(member.lastActiveAt).toLocaleDateString()}`}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
