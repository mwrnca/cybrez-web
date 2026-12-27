import { useQuery } from "@tanstack/react-query";

import {
  getMyUnitAccess,
  getOrganizationUnits,
} from "../api/organizationUnitsApi";

export function useOrganizationUnits(organizationId: string, enabled = true) {
  return useQuery({
    queryKey: ["organization-units", organizationId],
    queryFn: () => getOrganizationUnits(organizationId),
    enabled: enabled && !!organizationId,
  });
}

/** The departments I am in or lead, for showing the right buttons. */
export function useMyUnits(organizationId: string, enabled = true) {
  const query = useQuery({
    queryKey: ["my-units", organizationId],
    queryFn: () => getMyUnitAccess(organizationId),
    enabled: enabled && !!organizationId,
  });
  const access = query.data;
  return {
    ...query,
    access,
    isLeader:
      !!access &&
      (access.organization_wide || access.managed_unit_ids.length > 0),
    manages: (unitId: string | null | undefined) =>
      !!access &&
      (access.organization_wide ||
        (!!unitId && access.managed_unit_ids.includes(unitId))),
    /** Leads the department that does this work, such as "dispatch". */
    runs: (name: string) =>
      !!access && (access.is_admin || access.functions.includes(name)),
  };
}
