import { apiFetch } from "@/lib/api";
import type { AdminUserDetail, AdminUserListItem } from "./types";

export function searchUsers(search: string) {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  return apiFetch<AdminUserListItem[]>(`/admin/users${query}`);
}

export function getUser(userId: string) {
  return apiFetch<AdminUserDetail>(`/admin/users/${userId}`);
}

export function suspendUser(userId: string) {
  return apiFetch<{ suspended: boolean }>(`/admin/users/${userId}/suspend`, { method: "POST" });
}

export function unsuspendUser(userId: string) {
  return apiFetch<{ suspended: boolean }>(`/admin/users/${userId}/unsuspend`, { method: "POST" });
}

export function verifyUserEmail(userId: string) {
  return apiFetch<{ verified: boolean }>(`/admin/users/${userId}/verify-email`, { method: "POST" });
}

export function adjustWallet(userId: string, amountNgn: number, reason: string) {
  return apiFetch<{ adjusted: boolean }>(`/admin/users/${userId}/adjust-wallet`, {
    method: "POST",
    body: JSON.stringify({ amountNgn, reason }),
  });
}

export function impersonateUser(userId: string, reason: string) {
  return apiFetch<{ actionLink: string }>(`/admin/users/${userId}/impersonate`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}
