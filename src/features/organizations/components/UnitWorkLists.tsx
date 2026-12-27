import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import { ErrorNote, StatusPill } from "@/components/module";
import { formatUserFacingError } from "@/utils/errorUtils";

import { getUnitWork, type WorkItem } from "../api/organizationUnitsApi";

export function WorkList({ items, empty }: { items: WorkItem[]; empty: string }) {
  if (!items.length) return <p className="cybrez-muted">{empty}</p>;
  return (
    <ul className="cybrez-module-list">
      {items.map((item) => (
        <li key={item.public_id}>
          <div>
            <Link to={`/tasks/${item.public_id}`}>
              <strong>{item.title}</strong>
            </Link>
            <span className="cybrez-muted">
              {[item.unit_name, item.assignee_name ?? "Nobody yet", item.project_name]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </div>
          {item.due_date && (
            <StatusPill
              tone={dayjs(item.due_date).isBefore(dayjs()) ? "danger" : "neutral"}
            >
              Due {dayjs(item.due_date).format("D MMM")}
            </StatusPill>
          )}
        </li>
      ))}
    </ul>
  );
}

/** What a head needs to see. Without `unitId`: every department they lead. */
export default function UnitWorkLists({
  organizationId,
  unitId,
}: {
  organizationId: string;
  unitId?: string;
}) {
  const work = useQuery({
    queryKey: ["unit-work", organizationId, unitId ?? "all"],
    queryFn: () => getUnitWork(organizationId, unitId),
  });
  if (work.isLoading) return <p className="cybrez-muted">Loading the work...</p>;
  if (!work.data) {
    return <ErrorNote message={formatUserFacingError(work.error)} />;
  }
  const { to_approve, to_allocate, late, people } = work.data;
  return (
    <>
      <section className="cybrez-card cybrez-module-panel">
        <h2>Waiting for my approval ({to_approve.length})</h2>
        <WorkList items={to_approve} empty="Nothing to approve." />
      </section>
      <section className="cybrez-card cybrez-module-panel">
        <h2>To allocate ({to_allocate.length})</h2>
        <WorkList
          items={to_allocate}
          empty="Every task has someone who does it."
        />
      </section>
      <section className="cybrez-card cybrez-module-panel">
        <h2>Late ({late.length})</h2>
        <WorkList items={late} empty="Nothing is late." />
      </section>
      <section className="cybrez-card cybrez-module-panel">
        <h2>Who has how much work</h2>
        {people.length ? (
          <div className="cybrez-table-scroll">
            <table className="cybrez-module-table">
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Open</th>
                  <th>Late</th>
                </tr>
              </thead>
              <tbody>
                {people.map((person) => (
                  <tr key={person.user_id}>
                    <td>
                      {person.full_name}
                      {person.job_title && (
                        <span className="cybrez-muted"> · {person.job_title}</span>
                      )}
                    </td>
                    <td>{person.open_tasks}</td>
                    <td>{person.late_tasks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="cybrez-muted">Nobody is in this department yet.</p>
        )}
      </section>
    </>
  );
}
