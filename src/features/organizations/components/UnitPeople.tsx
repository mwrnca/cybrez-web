import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field, StatusPill } from "@/components/module";
import type { Membership } from "@/features/memberships/types/membership";
import { useAction } from "@/hooks/useAction";
import { formatUserFacingError } from "@/utils/errorUtils";

import {
  addOrganizationUnitMember,
  getOrganizationUnitMembers,
  removeOrganizationUnitMember,
  updateOrganizationUnitMember,
  type OrganizationUnit,
  type OrganizationUnitMember,
} from "../api/organizationUnitsApi";
import { POSITION_LABELS, type UnitPosition } from "../structure";

const REFRESH = [
  "unit-members",
  "organization-units",
  "my-units",
  "unplaced-members",
  "unit-work",
];

function PositionSelect({
  id,
  value,
  onChange,
  canAppoint,
}: {
  id?: string;
  value: UnitPosition;
  onChange: (value: UnitPosition) => void;
  canAppoint: boolean;
}) {
  return (
    <select
      id={id}
      className="cybrez-select"
      value={value}
      disabled={!canAppoint}
      onChange={(event) => onChange(event.target.value as UnitPosition)}
    >
      {Object.entries(POSITION_LABELS).map(([key, label]) => (
        <option key={key} value={key}>
          {label}
        </option>
      ))}
    </select>
  );
}

function EditPerson({
  organizationId,
  unit,
  person,
  onDone,
}: {
  organizationId: string;
  unit: OrganizationUnit;
  person: OrganizationUnitMember;
  onDone: () => void;
}) {
  const [position, setPosition] = useState(person.position);
  const [title, setTitle] = useState(person.job_title ?? "");
  const [main, setMain] = useState(person.is_main);
  const save = useAction(
    () =>
      updateOrganizationUnitMember(
        organizationId,
        unit.public_id,
        person.user_id,
        {
          position,
          job_title: title.trim() || null,
          ...(main && !person.is_main ? { is_main: true as const } : {}),
        },
      ),
    REFRESH,
    "This could not be saved.",
  );
  return (
    <form
      className="cybrez-module-form is-row cybrez-delivery-extra"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(undefined, { onSuccess: onDone });
      }}
    >
      <Field label="Position">
        <PositionSelect
          value={position}
          onChange={setPosition}
          canAppoint={unit.can_appoint}
        />
      </Field>
      <Field label="Job title">
        <input
          className="cybrez-input"
          value={title}
          maxLength={120}
          placeholder="Lecturer, Head Chef..."
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>
      {!person.is_main && (
        <label>
          <input
            type="checkbox"
            checked={main}
            onChange={(event) => setMain(event.target.checked)}
          />{" "}
          Make this their main department
        </label>
      )}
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

export default function UnitPeople({
  organizationId,
  unit,
  members,
}: {
  organizationId: string;
  unit: OrganizationUnit;
  members: Membership[];
}) {
  const people = useQuery({
    queryKey: ["unit-members", organizationId, unit.public_id],
    queryFn: () => getOrganizationUnitMembers(organizationId, unit.public_id),
  });
  const [editing, setEditing] = useState<string | null>(null);
  const [userId, setUserId] = useState("");
  const [position, setPosition] = useState<UnitPosition>("member");
  const [title, setTitle] = useState("");
  const add = useAction(
    () =>
      addOrganizationUnitMember(organizationId, unit.public_id, {
        user_id: userId,
        position,
        job_title: title.trim() || null,
      }),
    REFRESH,
    "This person could not be added.",
  );
  const remove = useAction(
    (id: string) =>
      removeOrganizationUnitMember(organizationId, unit.public_id, id),
    REFRESH,
    "This person could not be removed.",
  );
  const here = new Set(people.data?.map((person) => person.user_id));
  const others = members.filter(
    (member) => !here.has(member.user_id) && member.role !== "student",
  );

  return (
    <section className="cybrez-card cybrez-module-panel">
      <h2>People ({people.data?.length ?? unit.member_count})</h2>
      <ErrorNote
        message={
          people.error ? formatUserFacingError(people.error) : remove.message
        }
      />
      {people.data?.length === 0 && (
        <p className="cybrez-muted">Nobody is here yet.</p>
      )}
      <ul className="cybrez-module-list">
        {people.data?.map((person) => (
          <li key={person.public_id}>
            <div>
              <strong>{person.user_full_name}</strong>
              <span className="cybrez-muted">
                {person.job_title ?? person.user_email}
              </span>
            </div>
            <div className="cybrez-module-actions">
              {person.position !== "member" && (
                <StatusPill tone="info">
                  {POSITION_LABELS[person.position]}
                </StatusPill>
              )}
              {!person.is_main && <StatusPill>Also elsewhere</StatusPill>}
              {unit.can_manage && (
                <>
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-ghost"
                    aria-label={`Change ${person.user_full_name}`}
                    onClick={() =>
                      setEditing(
                        editing === person.user_id ? null : person.user_id,
                      )
                    }
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-ghost"
                    aria-label={`Remove ${person.user_full_name}`}
                    disabled={remove.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Take ${person.user_full_name} out of ${unit.name}? They stay in the organization.`,
                        )
                      ) {
                        remove.mutate(person.user_id);
                      }
                    }}
                  >
                    Remove
                  </button>
                </>
              )}
            </div>
            {editing === person.user_id && (
              <EditPerson
                organizationId={organizationId}
                unit={unit}
                person={person}
                onDone={() => setEditing(null)}
              />
            )}
          </li>
        ))}
      </ul>
      {unit.can_manage && others.length > 0 && (
        <form
          className="cybrez-module-panel cybrez-module-form is-row cybrez-inline-form"
          onSubmit={(event) => {
            event.preventDefault();
            add.mutate(undefined, {
              onSuccess: () => {
                setUserId("");
                setTitle("");
                setPosition("member");
              },
            });
          }}
        >
          <Field label="Add someone from the organization">
            <select
              className="cybrez-select"
              value={userId}
              required
              onChange={(event) => setUserId(event.target.value)}
            >
              <option value="">Choose a person</option>
              {others.map((member) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.user_full_name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Position">
            <PositionSelect
              value={position}
              onChange={setPosition}
              canAppoint={unit.can_appoint}
            />
          </Field>
          <Field label="Job title (optional)">
            <input
              className="cybrez-input"
              value={title}
              maxLength={120}
              onChange={(event) => setTitle(event.target.value)}
            />
          </Field>
          <ErrorNote message={add.message} />
          <button
            type="submit"
            className="cybrez-button cybrez-button-secondary"
            disabled={!userId || add.isPending}
          >
            {add.isPending ? "Adding..." : "Add"}
          </button>
        </form>
      )}
    </section>
  );
}
