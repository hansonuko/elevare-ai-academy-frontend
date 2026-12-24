"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMyTicketMessages, useMyTickets, useOpenTicket, useReplyToTicket } from "@/features/support/hooks";
import type { TicketStatus } from "@/features/support/types";

const STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  pending: "Awaiting support",
  resolved: "Resolved",
};

function NewTicketForm({ onDone }: { onDone: () => void }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const openTicket = useOpenTicket();

  function handleSubmit() {
    if (!subject.trim() || !body.trim()) return;
    openTicket.mutate(
      { subject: subject.trim(), body: body.trim() },
      {
        onSuccess: () => {
          toast.success("Ticket opened");
          onDone();
        },
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <div className="space-y-3">
      <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" />
      <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="What's going on?" rows={4} />
      <div className="flex gap-2">
        <Button disabled={!subject.trim() || !body.trim() || openTicket.isPending} onClick={handleSubmit}>
          {openTicket.isPending ? "Opening…" : "Open ticket"}
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function TicketThread({ ticketId }: { ticketId: string }) {
  const { data: messages, isLoading } = useMyTicketMessages(ticketId);
  const reply = useReplyToTicket(ticketId);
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
    <div className="space-y-3">
      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      <div className="space-y-3">
        {messages?.map((m) => (
          <div key={m.id} className="rounded-lg border border-border p-3 text-sm">
            <p className="whitespace-pre-wrap">{m.body}</p>
            <p className="mt-1 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</p>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Reply…" rows={2} />
        <Button
          onClick={handleReply}
          disabled={!draft.trim() || reply.isPending}
          className="self-end"
          aria-label="Send reply"
        >
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export default function SupportPage() {
  const { data: tickets, isLoading, error } = useMyTickets();
  const [composing, setComposing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">Support</h1>
          <p className="text-sm text-muted-foreground">Open a ticket and we&rsquo;ll get back to you.</p>
        </div>
        {!composing && (
          <Button onClick={() => setComposing(true)}>
            <Plus className="size-4" />
            New ticket
          </Button>
        )}
      </div>

      {composing && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">New ticket</CardTitle>
          </CardHeader>
          <CardContent>
            <NewTicketForm onDone={() => setComposing(false)} />
          </CardContent>
        </Card>
      )}

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}

      {tickets?.length === 0 && !composing && (
        <p className="text-sm text-muted-foreground">No tickets yet.</p>
      )}

      <div className="space-y-2">
        {tickets?.map((ticket) => (
          <Card key={ticket.id}>
            <button
              className="flex w-full items-center justify-between gap-3 p-4 text-left"
              onClick={() => setSelectedId(selectedId === ticket.id ? null : ticket.id)}
            >
              <span className="text-sm font-medium">{ticket.subject}</span>
              <span className="text-xs text-muted-foreground">{STATUS_LABELS[ticket.status]}</span>
            </button>
            {selectedId === ticket.id && (
              <CardContent className="border-t border-border pt-4">
                <TicketThread ticketId={ticket.id} />
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
