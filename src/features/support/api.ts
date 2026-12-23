import { apiFetch } from "@/lib/api";
import type { SupportTicket, TicketMessage } from "./types";

export function listMyTickets() {
  return apiFetch<SupportTicket[]>("/support/tickets");
}

export function openTicket(subject: string, body: string) {
  return apiFetch<SupportTicket>("/support/tickets", {
    method: "POST",
    body: JSON.stringify({ subject, body }),
  });
}

export function listMyTicketMessages(ticketId: string) {
  return apiFetch<TicketMessage[]>(`/support/tickets/${ticketId}`);
}

export function replyToTicket(ticketId: string, body: string) {
  return apiFetch<TicketMessage>(`/support/tickets/${ticketId}/messages`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}
