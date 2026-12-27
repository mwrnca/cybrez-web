import { useState } from "react";

import { ErrorNote, Field } from "@/components/module";
import { useAction } from "@/hooks/useAction";

import {
  saveOrganizationUnit,
  type OrganizationUnit,
} from "../api/organizationUnitsApi";
import {
  FUNCTIONS,
  KIND_LABELS,
  withBelow,
  type UnitFunction,
  type UnitKind,
} from "../structure";
import UnitSelect from "./UnitSelect";

export default function UnitForm({
  organizationId,
  organizationType,
  units,
  unit,
  onDone,
}: {
  organizationId: string;
  organizationType?: string;
  units: OrganizationUnit[];
  unit: OrganizationUnit | null;
  onDone: () => void;
}) {
  const [name, setName] = useState(unit?.name ?? "");
  const [kind, setKind] = useState<UnitKind>(unit?.kind ?? "department");
  const [description, setDescription] = useState(unit?.description ?? "");
  const [parent, setParent] = useState(unit?.parent_unit_id ?? "");
  const [work, setWork] = useState<UnitFunction | "">(unit?.function ?? "");
  const functions = FUNCTIONS[organizationType ?? ""];
  const own = unit ? withBelow(units, unit.public_id) : new Set<string>();
  const save = useAction(
    () =>
      saveOrganizationUnit(organizationId, unit?.public_id ?? null, {
        name,
        kind,
        description: description || null,
        parent_unit_id: parent || null,
        ...(functions ? { function: work || null } : {}),
      }),
    ["organization-units", "my-units", "setup-checklist", "unit-work"],
    "This department could not be saved.",
  );

  return (
    <form
      className="cybrez-card cybrez-module-panel cybrez-module-form"
      onSubmit={async (event) => {
        event.preventDefault();
        save.mutate(undefined, { onSuccess: onDone });
      }}
    >
      <h2>{unit ? `Change ${unit.name}` : "New department"}</h2>
      <Field label="Name">
        <input
          className="cybrez-input"
          value={name}
          maxLength={255}
          required
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      <Field label="Kind">
        <select
          className="cybrez-select"
          value={kind}
          onChange={(event) => setKind(event.target.value as UnitKind)}
        >
          {Object.entries(KIND_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Part of">
        <UnitSelect
          units={units}
          value={parent}
          onChange={setParent}
          empty="Nothing, it is at the top"
          allow={(id) => !own.has(id)}
        />
      </Field>
      {functions && (
        <Field label="Its head also runs">
          <select
            className="cybrez-select"
            value={work}
            onChange={(event) => setWork(event.target.value as UnitFunction | "")}
          >
            <option value="">Nothing extra</option>
            {Object.entries(functions).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Description (optional)">
        <textarea
          className="cybrez-textarea"
          rows={3}
          maxLength={2000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </Field>
      <ErrorNote message={save.message} />
      <div className="cybrez-module-actions">
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={!name.trim() || save.isPending}
        >
          {save.isPending ? "Saving..." : "Save"}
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
