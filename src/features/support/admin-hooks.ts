import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as adminApi from "./admin-api";
import type { TicketStatus } from "./types";

export function useAllTickets(status?: TicketStatus) {
  return useQuery({
    queryKey: ["admin", "support", "tickets", status ?? "all"],
    queryFn: () => adminApi.listAllTickets(status),
  });
}

export function useTicketMessages(ticketId: string) {
  return useQuery({
    queryKey: ["admin", "support", "tickets", ticketId, "messages"],
    queryFn: () => adminApi.listTicketMessages(ticketId),
    enabled: Boolean(ticketId),
  });
}

export function useReplyAsAdmin(ticketId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => adminApi.replyAsAdmin(ticketId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "support", "tickets", ticketId, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "support", "tickets"] });
    },
  });
}

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ticketId, status }: { ticketId: string; status: TicketStatus }) =>
      adminApi.updateTicketStatus(ticketId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "support", "tickets"] }),
  });
}
