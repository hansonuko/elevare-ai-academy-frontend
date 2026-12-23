import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";

export function useMyTickets() {
  return useQuery({ queryKey: ["support", "tickets"], queryFn: api.listMyTickets });
}

export function useOpenTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ subject, body }: { subject: string; body: string }) => api.openTicket(subject, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["support", "tickets"] }),
  });
}

export function useMyTicketMessages(ticketId: string) {
  return useQuery({
    queryKey: ["support", "tickets", ticketId, "messages"],
    queryFn: () => api.listMyTicketMessages(ticketId),
  });
}

export function useReplyToTicket(ticketId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => api.replyToTicket(ticketId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support", "tickets", ticketId, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["support", "tickets"] });
    },
  });
}
