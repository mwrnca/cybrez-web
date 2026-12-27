import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { ModuleHeader, StatusPill } from "@/components/module";
import PageState from "@/components/PageState";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";

import { getUnplacedMembers } from "../api/organizationUnitsApi";
import SetupDepartments from "../components/SetupDepartments";
import UnitForm from "../components/UnitForm";
import { useOrganizationUnits } from "../hooks/useOrganizationUnits";
import { flattenTree, KIND_LABELS } from "../structure";

export default function OrganizationUnitsPage() {
  const organizationId = useParams().organizationId!;
  const { organization, can, isLoading, error } =
    useOrganizationPage(organizationId);
  const [adding, setAdding] = useState(false);
  const units = useOrganizationUnits(organizationId);
  const unplaced = useQuery({
    queryKey: ["unplaced-members", organizationId],
    queryFn: () => getUnplacedMembers(organizationId),
    enabled: can("manager") && !!units.data?.length,
  });
  const base = `/organizations/${organizationId}`;
  const isAdmin = can("admin");
  const isNew = units.data?.length === 0;

  return (
    <PageState
      loading={isLoading || units.isLoading}
      error={error ?? units.error ?? undefined}
    >
      <div className="cybrez-page cybrez-module">
        <ModuleHeader
          badge={organization?.name ?? "Organization"}
          title={isNew && isAdmin ? "Set up your departments" : "Departments"}
          action={
            isAdmin && !isNew ? (
              <button
                type="button"
                className="cybrez-button cybrez-button-primary"
                onClick={() => setAdding(!adding)}
              >
                {adding ? "Close" : "New department"}
              </button>
            ) : undefined
          }
        >
          {isNew && isAdmin
            ? "Start here. People are invited into a department, and its head gives out and approves the work."
            : "Who works where, and who leads each part."}
        </ModuleHeader>

        {isNew &&
          (isAdmin && organization ? (
            <SetupDepartments organization={organization} />
          ) : (
            <p className="cybrez-muted">
              The owner has not set up any departments yet.
            </p>
          ))}

        {adding && (
          <UnitForm
            organizationId={organizationId}
            organizationType={organization?.organization_type}
            units={units.data ?? []}
            unit={null}
            onDone={() => setAdding(false)}
          />
        )}

        {!isNew && (
          <ul className="cybrez-tree">
            {flattenTree(units.data ?? []).map(({ unit, depth }) => (
              <li
                key={unit.public_id}
                style={{ "--depth": depth } as React.CSSProperties}
              >
                <Link to={`${base}/units/${unit.public_id}`}>
                  <span className="cybrez-tree-name">
                    <strong>{unit.name}</strong>
                    <small>{KIND_LABELS[unit.kind]}</small>
                  </span>
                  <span className="cybrez-tree-facts">
                    {unit.head ? (
                      <span>
                        {unit.head.full_name}
                        <small> · {unit.head.job_title ?? "Head"}</small>
                      </span>
                    ) : (
                      <StatusPill tone="warning">No head yet</StatusPill>
                    )}
                    <small>
                      {unit.member_count}{" "}
                      {unit.member_count === 1 ? "person" : "people"}
                    </small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {!!unplaced.data?.length && (
          <section className="cybrez-card cybrez-module-panel">
            <h2>Not in a department yet ({unplaced.data.length})</h2>
            <p className="cybrez-muted">
              Open a department and add them there.
            </p>
            <ul className="cybrez-module-list">
              {unplaced.data.map((person) => (
                <li key={person.user_id}>
                  <div>
                    <strong>{person.user_full_name}</strong>
                    <span className="cybrez-muted">{person.user_email}</span>
                  </div>
                  <StatusPill>{person.role}</StatusPill>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </PageState>
  );
}
