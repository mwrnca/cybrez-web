import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field } from "@/components/module";
import { useMembers } from "@/features/memberships/hooks";
import { getOrganizationUnitMembers } from "@/features/organizations/api/organizationUnitsApi";
import UnitSelect from "@/features/organizations/components/UnitSelect";
import {
  useMyUnits,
  useOrganizationUnits,
} from "@/features/organizations/hooks/useOrganizationUnits";
import { fromLocalInput, toLocalInput } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";

import type {
  CreateTaskRequest,
  Task,
  TaskPriority,
  TaskStatus,
} from "../types/task";

const STATUSES: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  blocked: "Blocked",
  review: "Waiting for approval",
  done: "Done",
};

const PRIORITIES: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

type Props = {
  organizationId: string;
  initialData?: Task;
  /** The department of the project, as a first choice. */
  defaultUnitId?: string | null;
  onSubmit: (data: CreateTaskRequest) => Promise<void>;
};

export default function TaskForm({
  organizationId,
  initialData,
  defaultUnitId,
  onSubmit,
}: Props) {
  const units = useOrganizationUnits(organizationId);
  const mine = useMyUnits(organizationId);
  const members = useMembers(organizationId);
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [status, setStatus] = useState<TaskStatus>(
    initialData?.status ?? "todo",
  );
  const [priority, setPriority] = useState<TaskPriority>(
    initialData?.priority ?? "medium",
  );
  const [unitId, setUnitId] = useState(
    initialData ? (initialData.organization_unit_id ?? "") : (defaultUnitId ?? ""),
  );
  const [assigneeId, setAssigneeId] = useState(initialData?.assignee_id ?? "");
  const [reviewerId, setReviewerId] = useState(initialData?.reviewer_id ?? "");
  const [dueDate, setDueDate] = useState(
    initialData?.due_date ? toLocalInput(initialData.due_date) : "",
  );
  // Empty until someone chooses: work of a department needs approval.
  const [approval, setApproval] = useState<boolean | null>(
    initialData?.needs_approval ?? null,
  );
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const unitPeople = useQuery({
    queryKey: ["unit-members", organizationId, unitId],
    queryFn: () => getOrganizationUnitMembers(organizationId, unitId),
    enabled: !!unitId,
  });

  const hasUnits = !!units.data?.length;
  const orgWide = !!mine.access?.organization_wide;
  // Sent to a department I do not lead: its head chooses who does it.
  const elsewhere = !!mine.access && !!unitId && !mine.manages(unitId);
  const needsApproval = approval ?? !!unitId;
  const inUnit = new Set(unitPeople.data?.map((person) => person.user_id));
  const staff = (members.data ?? []).filter(
    (member) => member.role !== "student",
  );
  const here = staff.filter((member) => inUnit.has(member.user_id));
  const others = staff.filter((member) => !inUnit.has(member.user_id));

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setProblem(null);
    try {
      await onSubmit({
        title,
        description,
        status: elsewhere ? "todo" : status,
        priority,
        organization_unit_id: unitId || null,
        assignee_id: elsewhere ? null : assigneeId || null,
        reviewer_id: elsewhere || !needsApproval ? null : reviewerId || null,
        due_date: dueDate ? fromLocalInput(dueDate) : null,
        needs_approval: elsewhere ? true : needsApproval,
      });
    } catch (error) {
      setProblem(formatUserFacingError(error, "This task could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  const option = (member: (typeof staff)[number]) => (
    <option key={member.user_id} value={member.user_id}>
      {member.user_full_name}
    </option>
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="cybrez-card cybrez-module-panel cybrez-module-form"
    >
      <h2>{initialData ? "Edit task" : "New task"}</h2>
      <Field label="Title">
        <input
          className="cybrez-input"
          value={title}
          required
          maxLength={255}
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>
      <Field label="What has to be done">
        <textarea
          className="cybrez-textarea"
          value={description}
          rows={4}
          onChange={(event) => setDescription(event.target.value)}
        />
      </Field>
      {hasUnits && (
        <Field label="Department">
          <UnitSelect
            units={units.data!}
            value={unitId}
            required={!orgWide}
            empty={orgWide ? "No department" : "Choose a department"}
            onChange={(id) => {
              setUnitId(id);
              setReviewerId("");
            }}
          />
        </Field>
      )}
      {elsewhere ? (
        <p className="cybrez-muted">
          This goes to another department. Its head chooses who does it.
        </p>
      ) : (
        <Field label="Who does it">
          <select
            className="cybrez-select"
            value={assigneeId}
            onChange={(event) => setAssigneeId(event.target.value)}
          >
            <option value="">Nobody yet</option>
            {here.length > 0 && (
              <optgroup label="In this department">{here.map(option)}</optgroup>
            )}
            {here.length > 0 ? (
              <optgroup label="Others">{others.map(option)}</optgroup>
            ) : (
              others.map(option)
            )}
          </select>
        </Field>
      )}
      <div className="cybrez-two-columns">
        <Field label="Due">
          <input
            className="cybrez-input"
            type="datetime-local"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </Field>
        <Field label="Priority">
          <select
            className="cybrez-select"
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as TaskPriority)
            }
          >
            {Object.entries(PRIORITIES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      {!elsewhere && (
        <>
          <label>
            <input
              type="checkbox"
              checked={needsApproval}
              onChange={(event) => setApproval(event.target.checked)}
            />{" "}
            Someone must approve it before it is done
          </label>
          {needsApproval && (
            <Field label="Who approves it">
              <select
                className="cybrez-select"
                value={reviewerId}
                onChange={(event) => setReviewerId(event.target.value)}
              >
                <option value="">
                  {unitId ? "The head of the department" : "The owner or an admin"}
                </option>
                {staff
                  .filter((member) => member.user_id !== assigneeId)
                  .map(option)}
              </select>
            </Field>
          )}
          <Field label="Status">
            <select
              className="cybrez-select"
              value={status}
              onChange={(event) => setStatus(event.target.value as TaskStatus)}
            >
              {Object.entries(STATUSES)
                .filter(
                  ([key]) =>
                    key === initialData?.status ||
                    !needsApproval ||
                    (key !== "done" && key !== "review"),
                )
                .map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
            </select>
          </Field>
        </>
      )}
      <ErrorNote message={problem} />
      <div>
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={saving || !title.trim()}
        >
          {saving ? "Saving..." : initialData ? "Save task" : "Create task"}
        </button>
      </div>
    </form>
  );
}
