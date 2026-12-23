import { apiFetch } from "@/lib/api";
import type { AdminSupportTicket, TicketMessage, TicketStatus } from "./types";

export function listAllTickets(status?: TicketStatus) {
  const query = status ? `?status=${status}` : "";
  return apiFetch<AdminSupportTicket[]>(`/admin/support/tickets${query}`);
}

export function listTicketMessages(ticketId: string) {
  return apiFetch<TicketMessage[]>(`/admin/support/tickets/${ticketId}`);
}

export function replyAsAdmin(ticketId: string, body: string) {
  return apiFetch<TicketMessage>(`/admin/support/tickets/${ticketId}/messages`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}

export function updateTicketStatus(ticketId: string, status: TicketStatus) {
  return apiFetch<AdminSupportTicket>(`/admin/support/tickets/${ticketId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
