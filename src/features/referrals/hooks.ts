import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";

export function useMyReferrals() {
  return useQuery({ queryKey: ["referrals", "me"], queryFn: api.getMyReferrals });
}

export function useTeam() {
  return useQuery({ queryKey: ["referrals", "team"], queryFn: api.getTeam });
}

// `enabled` lets callers fetch only once a profile dialog actually opens, rather than
// eagerly fetching every row's full profile up front.
export function useTeammateProfile(userId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["referrals", "team", userId, "profile"],
    queryFn: () => api.getTeammateProfile(userId),
    enabled,
  });
}

export function useVerifyReferral() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.verifyReferral,
    onSuccess: (result) => {
      if (result.verified) {
        queryClient.invalidateQueries({ queryKey: ["referrals"] });
      }
    },
  });
}

export function useSendNudge() {
  return useMutation({
    mutationFn: ({ referredId, message }: { referredId: string; message: string }) =>
      api.sendNudge(referredId, message),
  });
}
