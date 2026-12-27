import { useState } from "react";

import { ErrorNote, Field } from "@/components/module";
import UnitSelect from "@/features/organizations/components/UnitSelect";
import {
  useMyUnits,
  useOrganizationUnits,
} from "@/features/organizations/hooks/useOrganizationUnits";
import {
  POSITION_LABELS,
  type UnitPosition,
} from "@/features/organizations/structure";

import type { CreateInvitationRequest } from "../types/invitation";

const ROLES = [
  { key: "employee", label: "Employee: works in their department" },
  { key: "viewer", label: "Viewer: can only look" },
  { key: "manager", label: "Manager: runs the whole organization's work" },
  { key: "admin", label: "Admin: also changes departments and settings" },
];

type Props = {
  organizationId: string;
  isOwner: boolean;
  isSchool: boolean;
  /** The department this page was opened from. */
  unitId?: string;
  error?: string | null;
  loading?: boolean;
  onSubmit: (data: CreateInvitationRequest) => Promise<void>;
};

export default function InvitationForm({
  organizationId,
  isOwner,
  isSchool,
  unitId: firstUnit = "",
  error,
  loading,
  onSubmit,
}: Props) {
  const units = useOrganizationUnits(organizationId);
  const mine = useMyUnits(organizationId);
  const leads = !!mine.access?.managed_unit_ids.length;
  const canInviteStaff = isOwner || leads;
  const [chosenRole, setRole] = useState<string | null>(null);
  const role = chosenRole ?? (canInviteStaff ? "employee" : "student");
  const [email, setEmail] = useState("");
  const [unitId, setUnitId] = useState(firstUnit);
  const [position, setPosition] = useState<UnitPosition>("member");
  const [jobTitle, setJobTitle] = useState("");

  const isStudent = role === "student";
  const wide = role === "admin" || role === "manager";
  const unit = units.data?.find((item) => item.public_id === unitId);
  const roles = [
    ...(canInviteStaff ? ROLES.slice(0, isOwner ? 4 : 2) : []),
    ...(isSchool ? [{ key: "student", label: "Student" }] : []),
  ];
  const allow = (id: string) =>
    isOwner ||
    !!mine.access?.managed_unit_ids.includes(id) ||
    (isStudent && mine.runs("registry"));

  return (
    <form
      className="cybrez-card cybrez-module-panel cybrez-module-form"
      onSubmit={async (event) => {
        event.preventDefault();
        await onSubmit({
          email,
          role,
          unit_id: unitId || null,
          position: isStudent || !unitId ? "member" : position,
          job_title: isStudent || !unitId ? null : jobTitle.trim() || null,
        });
      }}
    >
      <h2>Invite someone</h2>
      <Field label="Email">
        <input
          className="cybrez-input"
          placeholder="person@example.com"
          type="email"
          value={email}
          required
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <Field label="Role in the organization">
        <select
          className="cybrez-select"
          value={role}
          onChange={(event) => setRole(event.target.value)}
        >
          {roles.map((item) => (
            <option key={item.key} value={item.key}>
              {item.label}
            </option>
          ))}
        </select>
      </Field>
      {!!units.data?.length && (
        <Field label={wide ? "Department (optional)" : "Department"}>
          <UnitSelect
            units={units.data}
            value={unitId}
            onChange={setUnitId}
            required={!wide}
            allow={allow}
          />
        </Field>
      )}
      {!isStudent && unitId && (
        <div className="cybrez-two-columns">
          <Field label="Position">
            <select
              className="cybrez-select"
              value={position}
              onChange={(event) =>
                setPosition(event.target.value as UnitPosition)
              }
            >
              {Object.entries(POSITION_LABELS).map(([key, label]) => (
                <option
                  key={key}
                  value={key}
                  disabled={key !== "member" && !isOwner && !unit?.can_appoint}
                >
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Job title (optional)">
            <input
              className="cybrez-input"
              value={jobTitle}
              maxLength={120}
              placeholder="Lecturer, Head Chef..."
              onChange={(event) => setJobTitle(event.target.value)}
            />
          </Field>
        </div>
      )}
      <ErrorNote message={error} />
      <div>
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={loading || !email.trim()}
        >
          {loading ? "Sending..." : "Send invitation"}
        </button>
      </div>
    </form>
  );
}
