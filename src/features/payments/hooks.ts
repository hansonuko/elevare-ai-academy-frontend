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

/** Resolves the account holder's name once a 10-digit account number and a bank are both
 * picked — enabled/disabled by the caller rather than firing on every keystroke. */
export function useResolveAccount(accountNumber: string, bankCode: string) {
  return useQuery({
    queryKey: ["wallet", "resolve-account", accountNumber, bankCode],
    queryFn: () => api.resolveAccount(accountNumber, bankCode),
    enabled: /^\d{10}$/.test(accountNumber) && Boolean(bankCode),
    retry: false,
    staleTime: Infinity,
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
