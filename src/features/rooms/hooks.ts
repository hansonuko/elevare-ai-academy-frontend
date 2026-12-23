import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";
import type { RoomMessage, RoomTask, TaskStatus } from "./types";

export function useRooms() {
  return useQuery({ queryKey: ["rooms"], queryFn: api.listRooms });
}

export function useRoom(roomId: string) {
  return useQuery({ queryKey: ["rooms", roomId], queryFn: () => api.getRoom(roomId) });
}

export function useMessages(roomId: string) {
  return useQuery({ queryKey: ["rooms", roomId, "messages"], queryFn: () => api.listMessages(roomId) });
}

// Optimistic-free, but updates the cache directly on success rather than waiting on a
// refetch — the realtime subscription (features/rooms/realtime.ts) is what actually keeps
// *other* members' views current; this just makes the sender's own message appear instantly
// without a network round trip back.
export function useSendMessage(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => api.sendMessage(roomId, body),
    onSuccess: (message) => {
      queryClient.setQueryData<RoomMessage[]>(["rooms", roomId, "messages"], (prev) =>
        prev ? [...prev, message] : [message],
      );
    },
  });
}

export function useTasks(roomId: string) {
  return useQuery({ queryKey: ["rooms", roomId, "tasks"], queryFn: () => api.listTasks(roomId) });
}

export function useCreateTask(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ title, assigneeId }: { title: string; assigneeId?: string }) =>
      api.createTask(roomId, title, assigneeId),
    onSuccess: (task) => {
      queryClient.setQueryData<RoomTask[]>(["rooms", roomId, "tasks"], (prev) => (prev ? [...prev, task] : [task]));
    },
  });
}

export function useUpdateTaskStatus(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      api.updateTask(roomId, taskId, { status }),
    onSuccess: (updated) => {
      queryClient.setQueryData<RoomTask[]>(["rooms", roomId, "tasks"], (prev) =>
        prev?.map((t) => (t.id === updated.id ? updated : t)),
      );
    },
  });
}

export function useDeleteTask(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => api.deleteTask(roomId, taskId),
    onSuccess: (_void, taskId) => {
      queryClient.setQueryData<RoomTask[]>(["rooms", roomId, "tasks"], (prev) =>
        prev?.filter((t) => t.id !== taskId),
      );
    },
  });
}

export function useFiles(roomId: string) {
  return useQuery({ queryKey: ["rooms", roomId, "files"], queryFn: () => api.listFiles(roomId) });
}

export function useUploadFile(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => api.uploadFile(roomId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms", roomId, "files"] });
    },
  });
}
