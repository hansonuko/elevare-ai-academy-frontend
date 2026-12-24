"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ShieldAlert, ShieldCheck, UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { EDUCATION_LEVEL_LABELS, GENDER_LABELS, OCCUPATION_LABELS } from "@/features/profile/labels";
import {
  useAdjustWallet,
  useImpersonateUser,
  useSearchUsers,
  useSuspendUser,
  useUnsuspendUser,
  useUserDetail,
  useVerifyUserEmail,
} from "@/features/admin-users/hooks";
import type { AdminUserDetail } from "@/features/admin-users/types";

function AdjustWalletForm({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const [amountNgn, setAmountNgn] = useState("");
  const [reason, setReason] = useState("");
  const adjustWallet = useAdjustWallet(userId);

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Adjust wallet
      </Button>
    );
  }

  function handleSubmit() {
    const amount = Number(amountNgn);
    if (!amount || !reason.trim()) return;
    adjustWallet.mutate(
      { amountNgn: amount, reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success("Wallet adjusted");
          setOpen(false);
          setAmountNgn("");
          setReason("");
        },
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <div className="flex flex-col gap-2 sm:w-80">
      <Input
        type="number"
        value={amountNgn}
        onChange={(e) => setAmountNgn(e.target.value)}
        placeholder="Amount in NGN (negative to debit)"
      />
      <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (required, logged to audit)" />
      <div className="flex gap-2">
        <Button size="sm" disabled={!amountNgn || !reason.trim() || adjustWallet.isPending} onClick={handleSubmit}>
          {adjustWallet.isPending ? "Saving…" : "Confirm adjustment"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Super admin only — a plain admin account will be rejected.</p>
    </div>
  );
}

function ImpersonateAction({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const impersonate = useImpersonateUser(userId);

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <UserCog className="size-3.5" />
        Impersonate
      </Button>
    );
  }

  function handleConfirm() {
    if (!reason.trim()) return;
    impersonate.mutate(reason.trim(), {
      onSuccess: (result) => {
        // /auth/impersonate completes the session itself via supabase.auth.verifyOtp — see
        // that page's own comment for why this can't just be a raw Supabase magic-link URL.
        window.open(`/auth/impersonate?token=${encodeURIComponent(result.tokenHash)}`, "_blank", "noopener,noreferrer");
        toast.success("Opened a sign-in link as this user in a new tab");
        setOpen(false);
        setReason("");
      },
      onError: (err) => toast.error(err.message),
    });
  }

  return (
    <div className="flex flex-col gap-2 sm:w-80">
      <p className="text-xs text-muted-foreground">
        Opens a real sign-in session as this user in a new tab — this is audited. Using the same
        browser profile will replace your own admin session; you&rsquo;ll need to log back in afterward.
      </p>
      <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (required, logged to audit)" />
      <div className="flex gap-2">
        <Button size="sm" disabled={!reason.trim() || impersonate.isPending} onClick={handleConfirm}>
          {impersonate.isPending ? "Generating…" : "Confirm & open link"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function ProfileDetails({ user }: { user: AdminUserDetail }) {
  const hasAnyDetail =
    user.bio || user.gender || user.country || user.state || user.education_level || user.phone || user.occupation;

  return (
    <div className="space-y-3 border-t border-border pt-4">
      <div className="flex items-center gap-3">
        <Avatar size="sm">
          {user.avatar_url && <AvatarImage src={user.avatar_url} alt="" />}
          <AvatarFallback>{(user.full_name ?? user.email).slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <p className="text-sm font-medium text-muted-foreground">Profile details</p>
      </div>
      {!hasAnyDetail && <p className="text-sm text-muted-foreground">Nothing filled in yet.</p>}
      {hasAnyDetail && (
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          {user.bio && (
            <div className="sm:col-span-2">
              <p className="text-muted-foreground">Bio</p>
              <p className="font-medium">{user.bio}</p>
            </div>
          )}
          {user.gender && (
            <div>
              <p className="text-muted-foreground">Gender</p>
              <p className="font-medium">{GENDER_LABELS[user.gender]}</p>
            </div>
          )}
          {user.occupation && (
            <div>
              <p className="text-muted-foreground">Occupation</p>
              <p className="font-medium">{OCCUPATION_LABELS[user.occupation]}</p>
            </div>
          )}
          {(user.country || user.state) && (
            <div>
              <p className="text-muted-foreground">Location</p>
              <p className="font-medium">{[user.state, user.country].filter(Boolean).join(", ")}</p>
            </div>
          )}
          {user.education_level && (
            <div>
              <p className="text-muted-foreground">Education</p>
              <p className="font-medium">{EDUCATION_LEVEL_LABELS[user.education_level]}</p>
            </div>
          )}
          {user.phone && (
            <div>
              <p className="text-muted-foreground">Phone</p>
              <p className="font-medium">{user.phone}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function UserDetailPanel({ userId }: { userId: string }) {
  const { data: user, isLoading, error } = useUserDetail(userId);
  const suspend = useSuspendUser(userId);
  const unsuspend = useUnsuspendUser(userId);
  const verifyEmail = useVerifyUserEmail(userId);

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (error) return <p className="text-sm text-destructive">{error.message}</p>;
  if (!user) return null;

  const isBanned = Boolean(user.bannedUntil);
  const isEmailConfirmed = Boolean(user.emailConfirmedAt);

  return (
    <div className="space-y-4 border-t border-border pt-4">
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <p className="text-muted-foreground">Role</p>
          <p className="font-medium">{user.role}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Team size</p>
          <p className="font-medium">{user.teamSize}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Wallet (available)</p>
          <p className="font-medium">₦{user.wallet.available_balance_ngn.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Account status</p>
          <p className="flex items-center gap-1 font-medium">
            {isBanned ? (
              <>
                <ShieldAlert className="size-4 text-destructive" /> Suspended
              </>
            ) : (
              <>
                <ShieldCheck className="size-4 text-primary" /> Active
              </>
            )}
            {!isEmailConfirmed && " · email unverified"}
          </p>
        </div>
      </div>

      <ProfileDetails user={user} />

      <div className="flex flex-wrap gap-2">
        {isBanned ? (
          <Button
            size="sm"
            variant="outline"
            disabled={unsuspend.isPending}
            onClick={() =>
              unsuspend.mutate(undefined, {
                onSuccess: () => toast.success("User unsuspended"),
                onError: (err) => toast.error(err.message),
              })
            }
          >
            Unsuspend
          </Button>
        ) : (
          <Button
            size="sm"
            variant="destructive"
            disabled={suspend.isPending}
            onClick={() =>
              suspend.mutate(undefined, {
                onSuccess: () => toast.success("User suspended"),
                onError: (err) => toast.error(err.message),
              })
            }
          >
            Suspend
          </Button>
        )}
        {!isEmailConfirmed && (
          <Button
            size="sm"
            variant="outline"
            disabled={verifyEmail.isPending}
            onClick={() =>
              verifyEmail.mutate(undefined, {
                onSuccess: () => toast.success("Email manually verified"),
                onError: (err) => toast.error(err.message),
              })
            }
          >
            Verify email
          </Button>
        )}
        <AdjustWalletForm userId={userId} />
        <ImpersonateAction userId={userId} />
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const { data: users, isLoading, error } = useSearchUsers(submittedSearch);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">Search, review, and manage any student account.</p>
      </div>

      <div className="flex gap-2">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") setSubmittedSearch(search.trim());
          }}
          placeholder="Search by name or email…"
          className="max-w-md"
        />
        <Button variant="secondary" onClick={() => setSubmittedSearch(search.trim())}>
          Search
        </Button>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {users?.length === 0 && <p className="text-sm text-muted-foreground">No users found.</p>}

      <div className="space-y-2">
        {users?.map((user) => (
          <Card key={user.id}>
            <button
              className="flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left"
              onClick={() => setSelectedId(selectedId === user.id ? null : user.id)}
            >
              <div>
                <p className="text-sm font-medium">{user.full_name ?? user.email}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
              <span className="text-xs text-muted-foreground">{user.referral_code}</span>
            </button>
            {selectedId === user.id && (
              <CardContent className="pt-0">
                <UserDetailPanel userId={user.id} />
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
