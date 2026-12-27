import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { useOrganizations } from "@/features/organizations/hooks";
import {
  dismissSetup,
  getNumbers,
  getSetup,
} from "@/features/shared-core/api";
import { useAction } from "@/hooks/useAction";
import { useOrganization } from "@/hooks/useOrganization";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";
import { formatUserFacingError } from "@/utils/errorUtils";

export function SetupSteps({ organizationId }: { organizationId: string }) {
  const { can } = useOrganizationPage(organizationId);
  const setup = useQuery({
    queryKey: ["setup-checklist", organizationId],
    queryFn: () => getSetup(organizationId),
    enabled: can("admin"),
    staleTime: 0,
  });
  const dismiss = useAction(
    () => dismissSetup(organizationId),
    ["setup-checklist"],
    "Unable to hide this list.",
  );
  if (!setup.data || setup.data.dismissed) return null;
  const { steps } = setup.data;
  const done = steps.filter((step) => step.done).length;
  if (done === steps.length) return null;

  return (
    <section className="cybrez-card cybrez-module-panel">
      <div className="cybrez-module-row">
        <h2>
          Get started ({done} of {steps.length} done)
        </h2>
        <button
          type="button"
          className="cybrez-button cybrez-button-ghost"
          onClick={() => dismiss.mutate()}
        >
          Hide
        </button>
      </div>
      <ol className="cybrez-setup-steps">
        {steps.map((step) => (
          <li key={step.key} className={step.done ? "is-done" : ""}>
            <span aria-hidden="true">{step.done ? "✓" : "○"}</span>
            {step.done ? (
              <span>
                {step.title}
                <span className="cybrez-visually-hidden"> (done)</span>
              </span>
            ) : (
              <Link to={step.path}>{step.title}</Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function OrganizationSummary() {
  const { organization: active, setOrganization } = useOrganization();
  const { data: organizations = [] } = useOrganizations();
  const organization =
    organizations.find((item) => item.public_id === active?.public_id) ??
    organizations[0];
  const id = organization?.public_id ?? "";
  const numbers = useQuery({
    queryKey: ["organization-numbers", id],
    queryFn: () => getNumbers(id),
    enabled: !!id,
  });

  if (!organization) return null;
  const items = numbers.data
    ? [
        { key: "open", label: "Open tasks", value: numbers.data.open_tasks },
        {
          key: "overdue",
          label: "Overdue tasks",
          value: numbers.data.overdue_tasks,
        },
        {
          key: "events",
          label: "Events in the next 7 days",
          value: numbers.data.upcoming_events,
        },
        ...numbers.data.type_numbers,
      ]
    : [];

  return (
    <>
      <section className="cybrez-card cybrez-module-panel">
        <div className="cybrez-module-row">
          <h2>{organization.name}</h2>
          {organizations.length > 1 && (
            <select
              className="cybrez-select cybrez-summary-select"
              aria-label="Organization"
              value={id}
              onChange={(event) => {
                const next = organizations.find(
                  (item) => item.public_id === event.target.value,
                )!;
                setOrganization({
                  public_id: next.public_id,
                  name: next.name,
                  organization_type: next.organization_type,
                });
              }}
            >
              {organizations.map((item) => (
                <option key={item.public_id} value={item.public_id}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </div>
        {numbers.error ? (
          <p role="alert">{formatUserFacingError(numbers.error)}</p>
        ) : (
          <dl className="cybrez-numbers">
            {items.map((item) => (
              <div key={item.key}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
      <SetupSteps organizationId={id} />
    </>
  );
}
