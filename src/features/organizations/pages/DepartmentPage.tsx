import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { ErrorNote, ModuleHeader, StatusPill } from "@/components/module";
import PageState from "@/components/PageState";
import { useAction } from "@/hooks/useAction";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";

import { deleteOrganizationUnit } from "../api/organizationUnitsApi";
import UnitForm from "../components/UnitForm";
import UnitPeople from "../components/UnitPeople";
import UnitWorkLists from "../components/UnitWorkLists";
import { useOrganizationUnits } from "../hooks/useOrganizationUnits";
import { KIND_LABELS, unitPath } from "../structure";

export default function DepartmentPage() {
  const params = useParams();
  const organizationId = params.organizationId!;
  const navigate = useNavigate();
  const { organization, members, can, isLoading, error } =
    useOrganizationPage(organizationId);
  const units = useOrganizationUnits(organizationId);
  const [editing, setEditing] = useState(false);
  const base = `/organizations/${organizationId}`;
  const unit = units.data?.find((item) => item.public_id === params.unitId);
  const remove = useAction(
    () => deleteOrganizationUnit(organizationId, unit!.public_id),
    ["organization-units", "my-units", "setup-checklist"],
    "This department could not be deleted.",
  );
  const above = unit
    ? unitPath(units.data!, unit.public_id).slice(0, -1)
    : [];
  const below =
    units.data?.filter((item) => item.parent_unit_id === unit?.public_id) ?? [];

  return (
    <PageState
      loading={isLoading || units.isLoading}
      error={error ?? units.error ?? undefined}
      empty={!unit}
      emptyMessage="This department does not exist any more."
    >
      {unit && (
        <div className="cybrez-page cybrez-module" key={unit.public_id}>
          <nav className="cybrez-crumbs" aria-label="Where this department is">
            <Link to={`${base}/units`}>Departments</Link>
            {above.map((item) => (
              <Link key={item.public_id} to={`${base}/units/${item.public_id}`}>
                {item.name}
              </Link>
            ))}
          </nav>
          <ModuleHeader
            badge={KIND_LABELS[unit.kind]}
            title={unit.name}
            action={
              <div className="cybrez-module-actions">
                {unit.can_manage && (
                  <Link
                    className="cybrez-button cybrez-button-primary"
                    to={`${base}/invitations?unit=${unit.public_id}`}
                  >
                    Invite someone
                  </Link>
                )}
                {can("admin") && (
                  <>
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-secondary"
                      onClick={() => setEditing(!editing)}
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-ghost"
                      disabled={remove.isPending}
                      onClick={() => {
                        if (window.confirm(`Delete ${unit.name}?`)) {
                          remove.mutate(undefined, {
                            onSuccess: () => navigate(`${base}/units`),
                          });
                        }
                      }}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            }
          >
            {unit.description}
          </ModuleHeader>
          <ErrorNote message={remove.message} />
          {editing && (
            <UnitForm
              organizationId={organizationId}
              organizationType={organization?.organization_type}
              units={units.data!}
              unit={unit}
              onDone={() => setEditing(false)}
            />
          )}

          <section className="cybrez-card cybrez-module-panel">
            <h2>Who leads it</h2>
            {unit.head ? (
              <p>
                <strong>{unit.head.full_name}</strong>
                {" · "}
                {unit.head.job_title ?? "Head"}
              </p>
            ) : (
              <p>
                <StatusPill tone="warning">No head yet</StatusPill>{" "}
                <span className="cybrez-muted">
                  Until there is one, approvals go to the level above.
                </span>
              </p>
            )}
            {unit.deputies.map((deputy) => (
              <p key={deputy.user_id}>
                {deputy.full_name} · {deputy.job_title ?? "Deputy"}
              </p>
            ))}
          </section>

          {below.length > 0 && (
            <section className="cybrez-card cybrez-module-panel">
              <h2>Inside {unit.name}</h2>
              <ul className="cybrez-module-list">
                {below.map((item) => (
                  <li key={item.public_id}>
                    <div>
                      <Link to={`${base}/units/${item.public_id}`}>
                        <strong>{item.name}</strong>
                      </Link>
                      <span className="cybrez-muted">
                        {item.head?.full_name ?? "No head yet"} ·{" "}
                        {item.member_count}{" "}
                        {item.member_count === 1 ? "person" : "people"}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <UnitPeople
            organizationId={organizationId}
            unit={unit}
            members={members}
          />
          {unit.can_manage && (
            <UnitWorkLists
              organizationId={organizationId}
              unitId={unit.public_id}
            />
          )}
        </div>
      )}
    </PageState>
  );
}
