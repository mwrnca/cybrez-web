import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field, StatusPill, Tabs } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { formatUserFacingError } from "@/utils/errorUtils";

import { studentsApi, type Registration } from "../api/studentsApi";
import { courseLabel, REGISTRATION_STATUSES } from "../labels";

function RegistrationRow({
  organizationId,
  registration,
}: {
  organizationId: string;
  registration: Registration;
}) {
  const api = studentsApi(organizationId);
  const [note, setNote] = useState("");
  const answer = useAction(
    (approve: boolean) =>
      approve
        ? api.approveRegistration(registration.public_id)
        : api.returnRegistration(registration.public_id, note),
    ["school-registrations", "school-students"],
    "This could not be saved.",
  );
  const status = REGISTRATION_STATUSES[registration.status];
  return (
    <li>
      <div>
        <strong>{registration.student_name}</strong>
        <span className="cybrez-muted">
          {[
            registration.admission_number,
            registration.programme_name,
            registration.year && `Year ${registration.year}`,
            registration.term_name,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
        <span>{registration.courses.map(courseLabel).join(", ")}</span>
        {registration.note && (
          <span className="cybrez-muted">“{registration.note}”</span>
        )}
      </div>
      <StatusPill tone={status.tone}>{status.label}</StatusPill>
      {registration.can_decide && (
        <div className="cybrez-delivery-extra">
          <Field label="What must change (needed when you return it)">
            <input
              className="cybrez-input"
              value={note}
              maxLength={1000}
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
          <ErrorNote message={answer.message} />
          <div className="cybrez-module-actions">
            <button
              type="button"
              className="cybrez-button cybrez-button-primary"
              disabled={answer.isPending}
              onClick={() => answer.mutate(true)}
            >
              Approve
            </button>
            <button
              type="button"
              className="cybrez-button cybrez-button-secondary"
              disabled={answer.isPending || !note.trim()}
              onClick={() => answer.mutate(false)}
            >
              Return
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function RegistrationsTab({
  organizationId,
}: {
  organizationId: string;
}) {
  const [box, setBox] = useState<"waiting" | "all">("waiting");
  const list = useQuery({
    queryKey: ["school-registrations", organizationId, box],
    queryFn: () => studentsApi(organizationId).registrations(box),
  });
  return (
    <section className="cybrez-card cybrez-module-panel">
      <h2>Course registrations</h2>
      <Tabs
        label="Registrations"
        tabs={[
          { key: "waiting", label: "Waiting" },
          { key: "all", label: "All" },
        ]}
        active={box}
        onChange={setBox}
      />
      <ErrorNote
        message={list.error ? formatUserFacingError(list.error) : null}
      />
      {list.data?.length === 0 && (
        <p className="cybrez-muted">
          {box === "waiting" ? "Nothing is waiting." : "No registrations yet."}
        </p>
      )}
      <ul className="cybrez-module-list">
        {list.data?.map((registration) => (
          <RegistrationRow
            key={registration.public_id}
            organizationId={organizationId}
            registration={registration}
          />
        ))}
      </ul>
    </section>
  );
}
