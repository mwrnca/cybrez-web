import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field, StatusPill } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { formatDay } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";

import { studentsApi, type Term, type TermInput } from "../api/studentsApi";

const DATES: { key: keyof TermInput; label: string; higherOnly?: boolean }[] = [
  { key: "starts_on", label: "Starts" },
  { key: "ends_on", label: "Ends" },
  { key: "registration_opens_on", label: "Registration opens", higherOnly: true },
  { key: "registration_closes_on", label: "Registration closes", higherOnly: true },
];

function TermForm({
  organizationId,
  term,
  isHigher,
  onDone,
}: {
  organizationId: string;
  term: Term | null;
  isHigher: boolean;
  onDone: () => void;
}) {
  const [name, setName] = useState(term?.name ?? "");
  const [number, setNumber] = useState(String(term?.number ?? "1"));
  const [dates, setDates] = useState<Record<string, string>>({
    starts_on: term?.starts_on ?? "",
    ends_on: term?.ends_on ?? "",
    registration_opens_on: term?.registration_opens_on ?? "",
    registration_closes_on: term?.registration_closes_on ?? "",
  });
  const save = useAction(
    () =>
      studentsApi(organizationId).saveTerm(term?.public_id ?? null, {
        name,
        number: Number(number),
        starts_on: dates.starts_on,
        ends_on: dates.ends_on,
        registration_opens_on: dates.registration_opens_on || null,
        registration_closes_on: dates.registration_closes_on || null,
      }),
    ["school-terms"],
    "This could not be saved.",
  );
  return (
    <form
      className="cybrez-module-panel cybrez-plain"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(undefined, { onSuccess: onDone });
      }}
    >
      <div className="cybrez-two-columns">
        <Field label="Name">
          <input
            className="cybrez-input"
            value={name}
            maxLength={80}
            required
            placeholder={isHigher ? "Semester 1, 2027" : "Term 1, 2027"}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label="Which one in the year">
          <select
            className="cybrez-select"
            value={number}
            onChange={(event) => setNumber(event.target.value)}
          >
            {["1", "2", "3"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>
        {DATES.filter((item) => isHigher || !item.higherOnly).map((item) => (
          <Field key={item.key} label={item.label}>
            <input
              className="cybrez-input"
              type="date"
              required={!item.higherOnly}
              value={dates[item.key]}
              onChange={(event) =>
                setDates({ ...dates, [item.key]: event.target.value })
              }
            />
          </Field>
        ))}
      </div>
      <ErrorNote message={save.message} />
      <div className="cybrez-module-actions">
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={save.isPending}
        >
          Save
        </button>
        <button
          type="button"
          className="cybrez-button cybrez-button-ghost"
          onClick={onDone}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function TermsTab({
  organizationId,
  isHigher,
  canManage,
}: {
  organizationId: string;
  isHigher: boolean;
  canManage: boolean;
}) {
  const word = isHigher ? "semester" : "term";
  const [editing, setEditing] = useState<Term | "new" | null>(null);
  const terms = useQuery({
    queryKey: ["school-terms", organizationId],
    queryFn: () => studentsApi(organizationId).terms(),
  });
  return (
    <section className="cybrez-card cybrez-module-panel">
      <div className="cybrez-module-row">
        <h2>{isHigher ? "Semesters" : "Terms"}</h2>
        {canManage && !editing && (
          <button
            type="button"
            className="cybrez-button cybrez-button-primary"
            onClick={() => setEditing("new")}
          >
            New {word}
          </button>
        )}
      </div>
      {editing && (
        <TermForm
          key={editing === "new" ? "new" : editing.public_id}
          organizationId={organizationId}
          term={editing === "new" ? null : editing}
          isHigher={isHigher}
          onDone={() => setEditing(null)}
        />
      )}
      <ErrorNote
        message={terms.error ? formatUserFacingError(terms.error) : null}
      />
      {terms.data?.length === 0 && (
        <p className="cybrez-muted">No {word} has been added yet.</p>
      )}
      <ul className="cybrez-module-list">
        {terms.data?.map((term) => (
          <li key={term.public_id}>
            <div>
              <strong>{term.name}</strong>
              <span className="cybrez-muted">
                {term.starts_on && term.ends_on
                  ? `${formatDay(term.starts_on)} to ${formatDay(term.ends_on)}`
                  : "Courses from before you used semesters"}
              </span>
              {term.registration_opens_on && term.registration_closes_on && (
                <span className="cybrez-muted">
                  Registration: {formatDay(term.registration_opens_on)} to{" "}
                  {formatDay(term.registration_closes_on)}
                </span>
              )}
            </div>
            <div className="cybrez-module-actions">
              {term.is_current && <StatusPill tone="success">Now</StatusPill>}
              {term.registration_open && (
                <StatusPill tone="info">Registration open</StatusPill>
              )}
              {canManage && term.starts_on && (
                <button
                  type="button"
                  className="cybrez-button cybrez-button-ghost"
                  aria-label={`Change ${term.name}`}
                  onClick={() => setEditing(term)}
                >
                  Change
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
