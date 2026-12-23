import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";

export function useSearchUsers(search: string) {
  return useQuery({ queryKey: ["admin", "users", "search", search], queryFn: () => api.searchUsers(search) });
}

export function useUserDetail(userId: string | null) {
  return useQuery({
    queryKey: ["admin", "users", userId],
    queryFn: () => api.getUser(userId as string),
    enabled: Boolean(userId),
  });
}

function useInvalidateUser(userId: string) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["admin", "users", userId] });
}

export function useSuspendUser(userId: string) {
  const invalidate = useInvalidateUser(userId);
  return useMutation({ mutationFn: () => api.suspendUser(userId), onSuccess: invalidate });
}

export function useUnsuspendUser(userId: string) {
  const invalidate = useInvalidateUser(userId);
  return useMutation({ mutationFn: () => api.unsuspendUser(userId), onSuccess: invalidate });
}

export function useVerifyUserEmail(userId: string) {
  const invalidate = useInvalidateUser(userId);
  return useMutation({ mutationFn: () => api.verifyUserEmail(userId), onSuccess: invalidate });
}

export function useAdjustWallet(userId: string) {
  const invalidate = useInvalidateUser(userId);
  return useMutation({
    mutationFn: ({ amountNgn, reason }: { amountNgn: number; reason: string }) =>
      api.adjustWallet(userId, amountNgn, reason),
    onSuccess: invalidate,
  });
}

export function useImpersonateUser(userId: string) {
  return useMutation({ mutationFn: (reason: string) => api.impersonateUser(userId, reason) });
}
