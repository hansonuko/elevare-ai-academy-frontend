"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAllTickets, useReplyAsAdmin, useTicketMessages, useUpdateTicketStatus } from "@/features/support/admin-hooks";
import type { AdminSupportTicket, TicketStatus } from "@/features/support/types";

const STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  pending: "Awaiting support",
  resolved: "Resolved",
};

// SLA badge (docs/01-blueprint.md §3.8) is a client-side-only computation off `createdAt` —
// no backend timer, nothing to store.
const SLA_HOURS = 24;

const CANNED_RESPONSES = [
  "Thanks for reaching out — we're looking into this and will follow up shortly.",
  "This should now be resolved. Let us know if the issue comes back.",
  "Could you share a screenshot or the exact error message you're seeing?",
  "This is a known issue we're actively working on — thanks for your patience.",
];

function isOverdue(createdAt: string): boolean {
  return Date.now() - new Date(createdAt).getTime() > SLA_HOURS * 60 * 60 * 1000;
}

function TicketDetail({ ticket }: { ticket: AdminSupportTicket }) {
  const { data: messages, isLoading } = useTicketMessages(ticket.id);
  const reply = useReplyAsAdmin(ticket.id);
  const updateStatus = useUpdateTicketStatus();
  const [draft, setDraft] = useState("");

  function handleReply() {
    const body = draft.trim();
    if (!body || reply.isPending) return;
    reply.mutate(body, {
      onSuccess: () => setDraft(""),
      onError: (err) => toast.error(err.message),
    });
  }

  return (
    <div className="space-y-3 border-t border-border pt-4">
      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      <div className="space-y-3">
        {messages?.map((m) => (
          <div key={m.id} className="rounded-lg border border-border p-3 text-sm">
            <p className="whitespace-pre-wrap">{m.body}</p>
            <p className="mt-1 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</p>
          </div>
        ))}
      </div>

      <Select
        onValueChange={(value) => setDraft(value)}
      >
        <SelectTrigger className="w-full sm:w-72">
          <SelectValue placeholder="Insert a canned response…" />
        </SelectTrigger>
        <SelectContent>
          {CANNED_RESPONSES.map((response) => (
            <SelectItem key={response} value={response}>
              {response.length > 60 ? `${response.slice(0, 60)}…` : response}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Reply…" rows={3} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button onClick={handleReply} disabled={!draft.trim() || reply.isPending}>
          <Send className="size-4" />
          Send reply
        </Button>
        <Select
          value={ticket.status}
          onValueChange={(value) => updateStatus.mutate({ ticketId: ticket.id, status: value as TicketStatus })}
        >
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(STATUS_LABELS) as TicketStatus[]).map((status) => (
              <SelectItem key={status} value={status}>
                {STATUS_LABELS[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export default function AdminSupportPage() {
  const [statusFilter, setStatusFilter] = useState<TicketStatus | undefined>(undefined);
  const { data: tickets, isLoading, error } = useAllTickets(statusFilter);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Support queue</h1>
        <p className="text-sm text-muted-foreground">Every student support ticket, newest first.</p>
      </div>

      <div className="flex gap-2">
        <Button variant={statusFilter === undefined ? "default" : "outline"} size="sm" onClick={() => setStatusFilter(undefined)}>
          All
        </Button>
        {(Object.keys(STATUS_LABELS) as TicketStatus[]).map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(status)}
          >
            {STATUS_LABELS[status]}
          </Button>
        ))}
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {tickets?.length === 0 && <p className="text-sm text-muted-foreground">Nothing here.</p>}

      <div className="space-y-2">
        {tickets?.map((ticket) => (
          <Card key={ticket.id}>
            <button
              className="flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left"
              onClick={() => setSelectedId(selectedId === ticket.id ? null : ticket.id)}
            >
              <div>
                <p className="text-sm font-medium">{ticket.subject}</p>
                <p className="text-xs text-muted-foreground">{ticket.userEmail ?? "Unknown"}</p>
              </div>
              <div className="flex items-center gap-2">
                {ticket.status !== "resolved" && isOverdue(ticket.createdAt) && (
                  <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                    Overdue
                  </span>
                )}
                <span className="text-xs text-muted-foreground">{STATUS_LABELS[ticket.status]}</span>
              </div>
            </button>
            {selectedId === ticket.id && (
              <CardContent className="pt-0">
                <TicketDetail ticket={ticket} />
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
