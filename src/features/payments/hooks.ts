import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";

export function useWallet() {
  return useQuery({ queryKey: ["wallet"], queryFn: api.getWallet });
}

export function useWalletTransactions() {
  return useQuery({ queryKey: ["wallet", "transactions"], queryFn: api.getWalletTransactions });
}

export function useWithdraw() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.requestWithdrawal,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wallet"] }),
  });
}

export function useCreateEnrollment() {
  return useMutation({ mutationFn: api.createEnrollment });
}

export function useVerifyEnrollment(reference: string) {
  return useQuery({
    queryKey: ["enrollments", "verify", reference],
    queryFn: () => api.verifyEnrollment(reference),
    enabled: Boolean(reference),
    retry: false,
  });
}

export function useMyEnrollments() {
  return useQuery({ queryKey: ["enrollments", "me"], queryFn: api.getMyEnrollments });
}
