import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import type { Role } from "@/constants/roles";
import { useAuth } from "@/contexts/useAuth";
import { useMembers } from "@/features/memberships/hooks";
import { getOrganization } from "@/features/organizations/api/organizationsApi";
import { useOrganization } from "@/hooks/useOrganization";
import { ROLE_HIERARCHY } from "@/permissions/roleHierarchy";

/** Loads one organization, makes it the active one, and knows the user's role. */
export function useOrganizationPage(organizationId: string) {
  const { user } = useAuth();
  const { setOrganization } = useOrganization();
  const organizationQuery = useQuery({
    queryKey: ["organization", organizationId],
    queryFn: () => getOrganization(organizationId),
    enabled: !!organizationId,
  });
  const membersQuery = useMembers(organizationId);
  const organization = organizationQuery.data;
  const role = membersQuery.data?.find(
    (member) => member.user_id === user?.public_id,
  )?.role;

  useEffect(() => {
    if (organization) {
      setOrganization({
        public_id: organization.public_id,
        name: organization.name,
        organization_type: organization.organization_type,
      });
    }
  }, [organization, setOrganization]);

  return {
    organization,
    role,
    userId: user?.public_id,
    members: membersQuery.data ?? [],
    isLoading: organizationQuery.isLoading || membersQuery.isLoading,
    error: organizationQuery.error ?? membersQuery.error ?? undefined,
    /** Is the user at least this role here? Students are below every role. */
    can: (minimum: Role) =>
      (ROLE_HIERARCHY[role as Role] ?? 0) >= ROLE_HIERARCHY[minimum],
  };
}
