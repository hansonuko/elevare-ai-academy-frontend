export type TicketStatus = "open" | "pending" | "resolved";

export interface SupportTicket {
  id: string;
  subject: string;
  status: TicketStatus;
  created_at: string;
  updated_at: string;
}

export interface AdminSupportTicket {
  id: string;
  userId: string;
  userEmail: string | null;
  subject: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TicketMessage {
  id: string;
  author_id: string;
  body: string;
  created_at: string;
}
