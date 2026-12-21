import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import PageState from "@/components/PageState";
import { getOrganization } from "@/features/organizations/api/organizationsApi";
import { useOrganization } from "@/hooks/useOrganization";

export default function SchoolPage() {
  const { organizationId } = useParams();
  const { setOrganization } = useOrganization();

  const {
    data: organization,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["organization", organizationId],
    queryFn: () => getOrganization(organizationId!),
    enabled: !!organizationId,
  });

  useEffect(() => {
    if (!organization || organization.organization_type !== "school") {
      return;
    }
    setOrganization({
      public_id: organization.public_id,
      name: organization.name,
      organization_type: organization.organization_type,
    });
  }, [organization, setOrganization]);

  if (organization && organization.organization_type !== "school") {
    return <Navigate to={`/organizations/${organizationId}`} replace />;
  }

  return (
    <PageState
      loading={isLoading}
      error={isError ? error : undefined}
      empty={!organization}
      loadingMessage="Loading school..."
      emptyMessage="School not found."
    >
      <div className="cybrez-page">
        <span className="cybrez-badge">School</span>
        <h1>{organization?.name}</h1>
        <p className="cybrez-muted">
          The school timetable module will be available here.
        </p>
      </div>
    </PageState>
  );
}
