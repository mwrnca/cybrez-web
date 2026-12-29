import { useQuery } from "@tanstack/react-query";

import { hotelApi } from "./api";

export function useGuestSettings(organizationId: string, enabled = true) {
  return useQuery({
    queryKey: ["hotel-guest-settings", organizationId],
    queryFn: () => hotelApi(organizationId).guestSettings(),
    enabled,
  });
}
