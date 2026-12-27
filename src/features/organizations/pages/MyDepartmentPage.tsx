import { Link, useParams } from "react-router-dom";

import { ModuleHeader, StatusPill } from "@/components/module";
import PageState from "@/components/PageState";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";

import UnitWorkLists from "../components/UnitWorkLists";
import { useMyUnits } from "../hooks/useOrganizationUnits";
import { POSITION_LABELS } from "../structure";

export default function MyDepartmentPage() {
  const organizationId = useParams().organizationId!;
  const { organization, isLoading, error } =
    useOrganizationPage(organizationId);
  const mine = useMyUnits(organizationId);
  const base = `/organizations/${organizationId}`;

  return (
    <PageState
      loading={isLoading || mine.isLoading}
      error={error ?? mine.error ?? undefined}
    >
      <div className="cybrez-page cybrez-module">
        <ModuleHeader
          badge={organization?.name ?? "Organization"}
          title="My department"
          action={
            mine.isLeader ? (
              <Link
                className="cybrez-button cybrez-button-primary"
                to={`${base}/projects`}
              >
                Give out work
              </Link>
            ) : undefined
          }
        >
          {mine.isLeader
            ? "The work of the people you lead."
            : "Where you work in this organization."}
        </ModuleHeader>

        {mine.access?.units.length ? (
          <ul className="cybrez-module-list">
            {mine.access.units.map((unit) => (
              <li key={unit.unit_id}>
                <div>
                  <Link to={`${base}/units/${unit.unit_id}`}>
                    <strong>{unit.name}</strong>
                  </Link>
                  {unit.job_title && (
                    <span className="cybrez-muted">{unit.job_title}</span>
                  )}
                </div>
                <div className="cybrez-module-actions">
                  <StatusPill
                    tone={unit.position === "member" ? "neutral" : "info"}
                  >
                    {POSITION_LABELS[unit.position]}
                  </StatusPill>
                  {unit.is_main && <StatusPill>Main</StatusPill>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          !mine.access?.organization_wide && (
            <p className="cybrez-muted">You are not in a department yet.</p>
          )
        )}

        {mine.isLeader && <UnitWorkLists organizationId={organizationId} />}
      </div>
    </PageState>
  );
}
