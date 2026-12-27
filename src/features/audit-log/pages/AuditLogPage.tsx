import { useState } from "react";
import { useParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import { ErrorNote, Field, ModuleHeader } from "@/components/module";
import PageState from "@/components/PageState";
import { getAuditLog } from "@/features/shared-core/api";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";
import { formatMoment } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";

const PAGE_SIZE = 50;

function readable(action: string) {
  const words = action.replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export default function AuditLogPage() {
  const organizationId = useParams().organizationId!;
  const { organization, members, can, isLoading, error } =
    useOrganizationPage(organizationId);
  const [page, setPage] = useState(0);
  const [action, setAction] = useState("");
  const [person, setPerson] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const allowed = can("admin");
  const log = useQuery({
    queryKey: ["audit-log", organizationId, page, action, person, from, to],
    queryFn: () =>
      getAuditLog(organizationId, {
        offset: page * PAGE_SIZE,
        limit: PAGE_SIZE,
        action: action || undefined,
        user_id: person || undefined,
        since: from ? dayjs(from).toISOString() : undefined,
        until: to ? dayjs(to).add(1, "day").toISOString() : undefined,
      }),
    enabled: allowed,
    placeholderData: keepPreviousData,
  });
  const total = log.data?.total ?? 0;

  function filter(change: () => void) {
    change();
    setPage(0);
  }

  return (
    <PageState loading={isLoading} error={error}>
      <div className="cybrez-page cybrez-module">
        <ModuleHeader badge="Audit log" title={organization?.name}>
          Who changed what, and when. Only the owner and admins can see this.
        </ModuleHeader>
        {!allowed ? (
          <ErrorNote message="Only the owner and admins can open the audit log." />
        ) : (
          <>
            <div className="cybrez-card cybrez-module-panel cybrez-module-form is-row">
              <Field label="Person">
                <select
                  className="cybrez-input"
                  value={person}
                  onChange={(e) => filter(() => setPerson(e.target.value))}
                >
                  <option value="">Everyone</option>
                  {members.map((member) => (
                    <option key={member.user_id} value={member.user_id}>
                      {member.user_full_name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Action">
                <select
                  className="cybrez-input"
                  value={action}
                  onChange={(e) => filter(() => setAction(e.target.value))}
                >
                  <option value="">Everything</option>
                  {log.data?.actions.map((name) => (
                    <option key={name} value={name}>
                      {readable(name)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="From">
                <input
                  className="cybrez-input"
                  type="date"
                  value={from}
                  onChange={(e) => filter(() => setFrom(e.target.value))}
                />
              </Field>
              <Field label="To">
                <input
                  className="cybrez-input"
                  type="date"
                  value={to}
                  onChange={(e) => filter(() => setTo(e.target.value))}
                />
              </Field>
            </div>
            <ErrorNote
              message={log.error ? formatUserFacingError(log.error) : null}
            />
            {log.data && (
              <section className="cybrez-card cybrez-module-panel">
                {log.data.items.length === 0 ? (
                  <p className="cybrez-muted">Nothing matches these choices.</p>
                ) : (
                  <ul className="cybrez-module-list">
                    {log.data.items.map((entry) => (
                      <li key={entry.public_id}>
                        <div>
                          <strong>
                            {entry.description || readable(entry.action)}
                          </strong>
                          <span className="cybrez-muted">
                            {entry.user_name} · {readable(entry.action)}
                          </span>
                        </div>
                        <time dateTime={entry.created_at}>
                          {formatMoment(entry.created_at)}
                        </time>
                      </li>
                    ))}
                  </ul>
                )}
                {total > PAGE_SIZE && (
                  <div className="cybrez-module-actions">
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-secondary"
                      disabled={page === 0}
                      onClick={() => setPage(page - 1)}
                    >
                      Newer
                    </button>
                    <span>
                      Page {page + 1} of {Math.ceil(total / PAGE_SIZE)}
                    </span>
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-secondary"
                      disabled={(page + 1) * PAGE_SIZE >= total}
                      onClick={() => setPage(page + 1)}
                    >
                      Older
                    </button>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </PageState>
  );
}
