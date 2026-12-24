import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";

export function useMyProfile() {
  return useQuery({ queryKey: ["profile", "me"], queryFn: api.getMyProfile });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.updateMyProfile,
    onSuccess: (profile) => queryClient.setQueryData(["profile", "me"], profile),
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.uploadAvatar,
    onSuccess: (profile) => queryClient.setQueryData(["profile", "me"], profile),
  });
}
