import { apiFetch } from "@/lib/api";
import type { Room } from "./types";

export function listAllRoomsAdmin() {
  return apiFetch<Room[]>("/admin/rooms");
}

export function createProjectRoom(name: string, memberIds: string[]) {
  return apiFetch<Room>("/admin/rooms", {
    method: "POST",
    body: JSON.stringify({ name, memberIds }),
  });
}
