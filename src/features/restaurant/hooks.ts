import { useQuery } from "@tanstack/react-query";

import { restaurantApi } from "./api";

export function useRestaurant(organizationId: string) {
  return useQuery({
    queryKey: ["restaurant-settings", organizationId],
    queryFn: () => restaurantApi(organizationId).settings(),
  });
}
