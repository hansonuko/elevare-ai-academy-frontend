"use client";

import { useState } from "react";
import { Check, Copy, Send, Users } from "lucide-react";
import { toast } from "sonner";
import { AvatarWithLightbox } from "@/components/avatar-lightbox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { StatTile } from "@/components/stat-tile";
import { TeammateProfileDialog } from "@/components/teammate-profile-dialog";
import { useMyReferrals, useSendNudge, useTeam } from "@/features/referrals/hooks";
import type { DirectReferral, ReferralStatus, TeamMember } from "@/features/referrals/types";

const STATUS_LABELS: Record<ReferralStatus, string> = {
  signed_up: "Signed up",
  verified: "Verified",
  paid: "Paid",
};

const SHARE_MESSAGE = `I just applied for and received a scholarship to become an AI Developer with Elevare AI Academy's Full Stack AI Web and Mobile apps development course for one month. The scholarship will help me attend my goal of starting my tech career. I am also given the opportunity to earn while learning in the process, which is why I use my Invite opportunity to ask you to also take advantage of the training. Just before application closes on the January 5th, I encourage you to apply for, and join the learning community so that we can learn and build together. Once you apply using my link, we will automatically share a collaboration room together and build our next Web and mobile apps projects. I would not want you to miss the opportunity. The scholarship covers full training tuition of N350,000. Apply before January 5, 2027 to have access to the scholarship.

For the one month, you will be given access to paid AI tools, which the training has paid 60% for each participant, you are to pay only a token of N9,999 to receive login access to AI tools you will use for the training period.`;

function buildShareText(link: string) {
  return `${SHARE_MESSAGE}\n\n${link}`;
}

function CopyLinkButton({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(buildShareText(link));
    setCopied(true);
    toast.success("Invite link copied");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button variant="secondary" onClick={handleCopy} className="shrink-0">
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      {copied ? "Copied" : "Copy Invite link"}
    </Button>
  );
}

function ShareLinks({ link }: { link: string }) {
  const message = buildShareText(link);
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

/**
 * A "nudge" is a one-off reminder email sent on the referrer's behalf to a specific unpaid
 * referral (docs/01-blueprint.md §3.5) — not an in-app chat, see backend's
 * routes/referrals.ts. Inline composer rather than a modal, since there's no Dialog
 * primitive in this codebase yet and this doesn't need one.
 */
function NudgeComposer({ referredId }: { referredId: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const sendNudge = useSendNudge();

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Send className="size-3.5" />
        Send reminder
      </Button>
    );
  }

  function handleSend() {
    if (!message.trim()) return;
    sendNudge.mutate(
      { referredId, message: message.trim() },
      {
        onSuccess: () => {
          toast.success("Reminder sent");
          setOpen(false);
          setMessage("");
        },
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <div className="flex w-full flex-col gap-2 sm:w-80">
      <Textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Remind them to complete their tool-access payment…"
        rows={2}
      />
      <div className="flex gap-2">
        <Button size="sm" disabled={sendNudge.isPending || !message.trim()} onClick={handleSend}>
          {sendNudge.isPending ? "Sending…" : "Send"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function DirectReferralRow({ referral }: { referral: DirectReferral }) {
  const name = referral.referredName ?? referral.referredEmail ?? "Unknown";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0">
      <div className="flex items-center gap-3">
        <AvatarWithLightbox
          src={referral.referredAvatarUrl}
          alt={name}
          fallback={name.slice(0, 2).toUpperCase()}
        />
        <div>
          <p className="text-sm font-medium">{name}</p>
          <p className="text-xs text-muted-foreground">
            {STATUS_LABELS[referral.status]} · {new Date(referral.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <TeammateProfileDialog
          userId={referral.referredUserId}
          trigger={
            <Button variant="outline" size="sm">
              View profile
            </Button>
          }
        />
        {referral.status !== "paid" && <NudgeComposer referredId={referral.referredUserId} />}
      </div>
    </div>
  );
}

function TeamMemberRow({ member }: { member: TeamMember }) {
  const name = member.referredName ?? member.referredEmail ?? "Unknown";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0">
      <div className="flex items-center gap-3">
        <AvatarWithLightbox src={member.referredAvatarUrl} alt={name} fallback={name.slice(0, 2).toUpperCase()} />
        <div>
          <p className="text-sm">{name}</p>
          <p className="text-xs text-muted-foreground">
            {member.lessonsCompleted} lesson{member.lessonsCompleted === 1 ? "" : "s"} completed
            {member.lastActiveAt && ` · last active ${new Date(member.lastActiveAt).toLocaleDateString()}`}
          </p>
        </div>
      </div>
      <TeammateProfileDialog
        userId={member.referredUserId}
        trigger={
          <Button variant="outline" size="sm">
            View profile
          </Button>
        }
      />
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
                <DirectReferralRow key={referral.id} referral={referral} />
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
                <TeamMemberRow key={member.referredUserId} member={member} />
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
