import { apiFetch } from "@/lib/api";
import type { Profile } from "./types";
import type { UpdateProfileValues } from "./schemas";

export function getMyProfile() {
  return apiFetch<Profile>("/profile/me");
}

export function updateMyProfile(values: UpdateProfileValues) {
  return apiFetch<Profile>("/profile/me", { method: "PATCH", body: JSON.stringify(values) });
}

export function uploadAvatar(file: File) {
  const form = new FormData();
  form.set("file", file);
  return apiFetch<Profile>("/profile/me/avatar", { method: "POST", body: form });
}
