import { apiFetch } from "@/lib/api";
import type { Room, RoomDetail, RoomFile, RoomMessage, RoomTask, TaskStatus } from "./types";

export function listRooms() {
  return apiFetch<Room[]>("/rooms");
}

export function getRoom(roomId: string) {
  return apiFetch<RoomDetail>(`/rooms/${roomId}`);
}

export function listMessages(roomId: string, before?: string) {
  const query = before ? `?before=${encodeURIComponent(before)}` : "";
  return apiFetch<RoomMessage[]>(`/rooms/${roomId}/messages${query}`);
}

export function sendMessage(roomId: string, body: string) {
  return apiFetch<RoomMessage>(`/rooms/${roomId}/messages`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}

export function listTasks(roomId: string) {
  return apiFetch<RoomTask[]>(`/rooms/${roomId}/tasks`);
}

export function createTask(roomId: string, title: string, assigneeId?: string) {
  return apiFetch<RoomTask>(`/rooms/${roomId}/tasks`, {
    method: "POST",
    body: JSON.stringify({ title, assigneeId }),
  });
}

export function updateTask(
  roomId: string,
  taskId: string,
  input: { title?: string; status?: TaskStatus; assigneeId?: string | null },
) {
  return apiFetch<RoomTask>(`/rooms/${roomId}/tasks/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteTask(roomId: string, taskId: string) {
  return apiFetch<undefined>(`/rooms/${roomId}/tasks/${taskId}`, { method: "DELETE" });
}

export function listFiles(roomId: string) {
  return apiFetch<RoomFile[]>(`/rooms/${roomId}/files`);
}

export function uploadFile(roomId: string, file: File) {
  const form = new FormData();
  form.set("file", file);
  return apiFetch<RoomFile>(`/rooms/${roomId}/files`, { method: "POST", body: form });
}
