import { useQuery } from "@tanstack/react-query";
import * as api from "./api";

export function useAnalytics() {
  return useQuery({ queryKey: ["admin", "analytics"], queryFn: api.getAnalytics });
}
