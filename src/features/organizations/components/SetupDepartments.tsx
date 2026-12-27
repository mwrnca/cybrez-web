import { useState } from "react";
import { Link } from "react-router-dom";

import { ErrorNote } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import type { Organization } from "@/types/organization";

import { setUpOrganizationUnits } from "../api/organizationUnitsApi";
import {
  fromDraft,
  KIND_LABELS,
  suggestedUnits,
  toDraft,
  type DraftUnit,
  type SchoolLevel,
  type UnitKind,
} from "../structure";

const LEVELS: { key: SchoolLevel; title: string; text: string }[] = [
  {
    key: "higher",
    title: "University or college",
    text: "Schools or faculties, programmes, and students who register for courses each semester.",
  },
  {
    key: "basic",
    title: "Primary or secondary school",
    text: "Classes such as Form 1 East, each with a class teacher.",
  },
];

export default function SetupDepartments({
  organization,
}: {
  organization: Organization;
}) {
  const type = organization.organization_type;
  const [level, setLevel] = useState<SchoolLevel | null>(
    organization.school_level ?? null,
  );
  const [draft, setDraft] = useState<DraftUnit[]>(() =>
    toDraft(suggestedUnits(type, level)),
  );
  const [added, setAdded] = useState(0);
  const save = useAction(
    () =>
      setUpOrganizationUnits(organization.public_id, {
        units: fromDraft(draft),
        school_level: type === "school" ? level : null,
      }),
    ["organization-units", "my-units", "setup-checklist", "organization"],
    "These departments could not be saved.",
  );

  function chooseLevel(next: SchoolLevel) {
    setLevel(next);
    setDraft(toDraft(suggestedUnits(type, next)));
  }

  function change(key: string, values: Partial<DraftUnit>) {
    setDraft((lines) =>
      lines.map((line) => (line.key === key ? { ...line, ...values } : line)),
    );
  }

  function add(parent: DraftUnit | null) {
    const line: DraftUnit = {
      key: `new-${added}`,
      parent: parent?.key ?? null,
      name: "",
      kind: parent?.kind === "class" ? "class" : "department",
      chosen: true,
    };
    setAdded(added + 1);
    setDraft((lines) => {
      if (!parent) return [...lines, line];
      const last = lines.findLastIndex(
        (item) => item.key === parent.key || item.parent === parent.key,
      );
      return [...lines.slice(0, last + 1), line, ...lines.slice(last + 1)];
    });
  }

  const isOff = (line: DraftUnit) =>
    draft.some((item) => item.key === line.parent && !item.chosen);
  const count = draft.filter(
    (line) => line.chosen && !isOff(line) && line.name.trim(),
  ).length;

  return (
    <>
      {type === "school" && (
        <section className="cybrez-card cybrez-module-panel">
          <h2>What kind of school is it?</h2>
          <div className="cybrez-two-columns">
            {LEVELS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`cybrez-choice ${level === item.key ? "is-chosen" : ""}`}
                aria-pressed={level === item.key}
                onClick={() => chooseLevel(item.key)}
              >
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      {(type !== "school" || level) && (
        <form
          className="cybrez-card cybrez-module-panel"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <div>
            <h2>Your departments</h2>
            <p className="cybrez-muted">
              Untick what you do not have, change the names, and add what is
              missing. You can change all of it later.
            </p>
          </div>
          <ul className="cybrez-draft">
            {draft.map((line) => (
              <li
                key={line.key}
                className={line.parent ? "is-below" : ""}
                hidden={isOff(line)}
              >
                <input
                  type="checkbox"
                  aria-label={`Use ${line.name || "this department"}`}
                  checked={line.chosen}
                  onChange={(event) =>
                    change(line.key, { chosen: event.target.checked })
                  }
                />
                <input
                  className="cybrez-input"
                  aria-label="Name"
                  placeholder="Name"
                  value={line.name}
                  maxLength={255}
                  disabled={!line.chosen}
                  onChange={(event) =>
                    change(line.key, { name: event.target.value })
                  }
                />
                <select
                  className="cybrez-select"
                  aria-label={`Kind of ${line.name || "department"}`}
                  value={line.kind}
                  disabled={!line.chosen}
                  onChange={(event) =>
                    change(line.key, { kind: event.target.value as UnitKind })
                  }
                >
                  {Object.entries(KIND_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                {!line.parent && line.chosen && (
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-ghost"
                    aria-label={`Add below ${line.name || "this department"}`}
                    onClick={() => add(line)}
                  >
                    + Below
                  </button>
                )}
              </li>
            ))}
          </ul>
          <ErrorNote message={save.message} />
          <div className="cybrez-module-actions">
            <button
              type="button"
              className="cybrez-button cybrez-button-secondary"
              onClick={() => add(null)}
            >
              + Add another
            </button>
            <button
              type="submit"
              className="cybrez-button cybrez-button-primary"
              disabled={count === 0 || save.isPending}
            >
              {save.isPending ? "Saving..." : `Save ${count} departments`}
            </button>
            <Link
              className="cybrez-button cybrez-button-ghost"
              to={`/organizations/${organization.public_id}`}
            >
              Skip for now
            </Link>
          </div>
        </form>
      )}
    </>
  );
}
