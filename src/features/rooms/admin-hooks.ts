import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as adminApi from "./admin-api";

export function useAllRoomsAdmin() {
  return useQuery({ queryKey: ["admin", "rooms"], queryFn: adminApi.listAllRoomsAdmin });
}

export function useCreateProjectRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, memberIds }: { name: string; memberIds: string[] }) =>
      adminApi.createProjectRoom(name, memberIds),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "rooms"] }),
  });
}
