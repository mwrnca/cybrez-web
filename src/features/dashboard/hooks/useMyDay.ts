import { useQuery } from "@tanstack/react-query";

import { getMyDay } from "../api/dashboardApi";

export function useMyDay() {
  return useQuery({
    queryKey: ["dashboard", "my-day"],
    queryFn: getMyDay,
  });
}
