import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { ErrorNote, Field, ModuleHeader, StatusPill } from "@/components/module";
import PageState from "@/components/PageState";
import { importMembers } from "@/features/shared-core/api";
import { useAction } from "@/hooks/useAction";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";

const COLUMNS = "email,role,department,position,job_title";
const EXAMPLE = `${COLUMNS}\nperson@example.com,employee,Finance,member,Accountant\n`;

export default function ImportMembersPage() {
  const organizationId = useParams().organizationId!;
  const { organization, can, isLoading, error } =
    useOrganizationPage(organizationId);
  const [file, setFile] = useState<File | null>(null);
  const run = useAction(
    (preview: boolean) => importMembers(organizationId, file!, preview),
    ["invitations", "setup-checklist"],
    "This file could not be read.",
  );
  const result = run.data;

  return (
    <PageState loading={isLoading} error={error}>
      <div className="cybrez-page cybrez-module">
        <ModuleHeader badge="Members" title="Import members">
          Invite many people to {organization?.name} with a CSV file.
        </ModuleHeader>
        {!can("owner") ? (
          <ErrorNote message="Only the owner can invite many people at once." />
        ) : (
          <section className="cybrez-card cybrez-module-panel cybrez-module-form">
            <p>
              The first line must be <code>{COLUMNS}</code>. Then write one
              person per line. Roles: viewer, employee, manager, admin
              {organization?.organization_type === "school" && ", student"}.
              Write the department as it is called here. Position is head,
              deputy or member, and may stay empty like the job title.
              Everyone must have a CYBREZ account first.{" "}
              <a
                href={`data:text/csv;charset=utf-8,${encodeURIComponent(EXAMPLE)}`}
                download="members-example.csv"
              >
                Download an example
              </a>
              .
            </p>
            <Field label="CSV file">
              <input
                className="cybrez-input"
                type="file"
                accept=".csv,text/csv"
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  run.reset();
                }}
              />
            </Field>
            <ErrorNote message={run.message} />
            <div className="cybrez-module-actions">
              <button
                type="button"
                className="cybrez-button cybrez-button-secondary"
                disabled={!file || run.isPending}
                onClick={() => run.mutate(true)}
              >
                {run.isPending ? "Working..." : "Check the file"}
              </button>
              {result && result.ready > 0 && (
                <button
                  type="button"
                  className="cybrez-button cybrez-button-primary"
                  disabled={run.isPending}
                  onClick={() => run.mutate(false)}
                >
                  Invite {result.ready}{" "}
                  {result.ready === 1 ? "person" : "people"}
                </button>
              )}
            </div>
          </section>
        )}
        {result && (
          <section className="cybrez-card cybrez-module-panel">
            <h2>
              {result.invited > 0
                ? `${result.invited} invited`
                : `${result.ready} ready`}
              , {result.errors} with a problem
            </h2>
            <div className="cybrez-table-scroll">
              <table className="cybrez-module-table">
                <thead>
                  <tr>
                    <th>Line</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Position</th>
                    <th>Job title</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => (
                    <tr key={row.row}>
                      <td>{row.row}</td>
                      <td>{row.email || "—"}</td>
                      <td>{row.role}</td>
                      <td>{row.department || "—"}</td>
                      <td>{row.position || "—"}</td>
                      <td>{row.job_title || "—"}</td>
                      <td>
                        <StatusPill
                          tone={row.status === "error" ? "danger" : "success"}
                        >
                          {row.message}
                        </StatusPill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {result.invited > 0 && (
              <Link to={`/organizations/${organizationId}/invitations`}>
                See all invitations
              </Link>
            )}
          </section>
        )}
      </div>
    </PageState>
  );
}
