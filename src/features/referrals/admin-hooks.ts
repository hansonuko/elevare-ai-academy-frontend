import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as adminApi from "./admin-api";

export function useFlaggedReferrals() {
  return useQuery({ queryKey: ["admin", "referrals", "flagged"], queryFn: adminApi.listFlaggedReferrals });
}

export function useClearFraudFlag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.clearFraudFlag,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "referrals"] }),
  });
}
