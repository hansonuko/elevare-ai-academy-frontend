import { apiFetch } from "@/lib/api";
import type {
  AdminPayoutRequest,
  EnrollmentCheckout,
  EnrollmentVerification,
  MyEnrollment,
  Wallet,
  WalletTransaction,
  WithdrawInput,
  WithdrawResult,
} from "./types";

export function getWallet() {
  return apiFetch<Wallet>("/wallet");
}

export function getWalletTransactions() {
  return apiFetch<WalletTransaction[]>("/wallet/transactions");
}

export function requestWithdrawal(input: WithdrawInput) {
  return apiFetch<WithdrawResult>("/wallet/withdraw", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function resolveAccount(accountNumber: string, bankCode: string) {
  return apiFetch<{ accountName: string }>(
    `/wallet/resolve-account?accountNumber=${encodeURIComponent(accountNumber)}&bankCode=${encodeURIComponent(bankCode)}`,
  );
}

export function createEnrollment(courseId: string) {
  return apiFetch<EnrollmentCheckout>("/enrollments", {
    method: "POST",
    body: JSON.stringify({ courseId }),
  });
}

export function verifyEnrollment(reference: string) {
  return apiFetch<EnrollmentVerification>(`/enrollments/verify/${reference}`);
}

export function getMyEnrollments() {
  return apiFetch<MyEnrollment[]>("/enrollments/me");
}

export function listPendingPayouts() {
  return apiFetch<AdminPayoutRequest[]>("/admin/payouts");
}

export function approvePayout(id: string) {
  return apiFetch<{ status: string }>(`/admin/payouts/${id}/approve`, { method: "POST" });
}

export function rejectPayout(id: string, reason?: string) {
  return apiFetch<{ status: string }>(`/admin/payouts/${id}/reject`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}
