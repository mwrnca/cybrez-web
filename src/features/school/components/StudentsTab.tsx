import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field, StatusPill } from "@/components/module";
import {
  createInvitation,
  getInvitationLink,
} from "@/features/invitations/api/invitationsApi";
import UnitSelect from "@/features/organizations/components/UnitSelect";
import {
  useMyUnits,
  useOrganizationUnits,
} from "@/features/organizations/hooks/useOrganizationUnits";
import { useAction } from "@/hooks/useAction";
import { formatDay, dayKey } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";

import { inviteSchoolStudentByDirectMessage } from "../api/schoolApi";
import {
  studentsApi,
  type StudentDetail,
  type StudentStatus,
} from "../api/studentsApi";
import { courseLabel, STUDENT_STATUSES } from "../labels";

const REFRESH = ["school-students", "school-student", "organization-units"];

function InviteStudent({ organizationId }: { organizationId: string }) {
  const units = useOrganizationUnits(organizationId);
  const mine = useMyUnits(organizationId);
  const [email, setEmail] = useState("");
  const [unitId, setUnitId] = useState("");
  const [link, setLink] = useState("");
  const invite = useAction(
    async (byMessage: boolean) => {
      if (byMessage) {
        return (
          await inviteSchoolStudentByDirectMessage(
            organizationId,
            email,
            unitId || null,
          )
        ).acceptance_url;
      }
      const invitation = await createInvitation(organizationId, {
        email,
        role: "student",
        unit_id: unitId || null,
      });
      return (await getInvitationLink(invitation.public_id)).acceptance_url;
    },
    ["invitations", "conversations"],
    "This student could not be invited.",
  );
  const send = (byMessage: boolean) =>
    invite.mutate(byMessage, {
      onSuccess: (url) => {
        setLink(url);
        setEmail("");
      },
    });
  return (
    <form
      className="cybrez-card cybrez-module-panel"
      onSubmit={(event) => {
        event.preventDefault();
        send(false);
      }}
    >
      <h2>Invite a student</h2>
      <div className="cybrez-two-columns">
        <Field label="Email">
          <input
            className="cybrez-input"
            type="email"
            placeholder="student@example.com"
            value={email}
            required
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        {!!units.data?.length && (
          <Field label="Department or class">
            <UnitSelect
              units={units.data}
              value={unitId}
              onChange={setUnitId}
              required
              allow={(id) =>
                mine.runs("registry") ||
                !!mine.access?.managed_unit_ids.includes(id)
              }
            />
          </Field>
        )}
      </div>
      <ErrorNote message={invite.message} />
      <div className="cybrez-module-actions">
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={invite.isPending}
        >
          {invite.isPending ? "Inviting..." : "Create an invitation link"}
        </button>
        <button
          type="button"
          className="cybrez-button cybrez-button-secondary"
          disabled={!email || (!!units.data?.length && !unitId) || invite.isPending}
          onClick={() => send(true)}
        >
          Send it as a message
        </button>
      </div>
      {link && (
        <p className="cybrez-module-text">
          Invitation link: <a href={link}>{link}</a>
        </p>
      )}
    </form>
  );
}

function RecordForm({
  organizationId,
  student,
  isHigher,
}: {
  organizationId: string;
  student: StudentDetail;
  isHigher: boolean;
}) {
  const api = studentsApi(organizationId);
  const units = useOrganizationUnits(organizationId);
  const mine = useMyUnits(organizationId);
  const programmes = useQuery({
    queryKey: ["school-programmes", organizationId],
    queryFn: api.programmes,
    enabled: isHigher,
  });
  const [number, setNumber] = useState(student.admission_number ?? "");
  const [unitId, setUnitId] = useState(student.unit_id ?? "");
  const [programmeId, setProgrammeId] = useState(student.programme_id ?? "");
  const [year, setYear] = useState(String(student.year ?? ""));
  const [intake, setIntake] = useState(student.intake ?? "");
  const [saved, setSaved] = useState(false);
  const save = useAction(
    () =>
      api.saveStudent(student.user_id, {
        admission_number: number.trim() || null,
        unit_id: unitId,
        programme_id: programmeId || null,
        year: year ? Number(year) : null,
        intake: intake.trim() || null,
      }),
    REFRESH,
    "This record could not be saved.",
  );
  return (
    <form
      className="cybrez-module-panel cybrez-plain"
      onChange={() => setSaved(false)}
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(undefined, { onSuccess: () => setSaved(true) });
      }}
    >
      <div className="cybrez-two-columns">
        <Field label="Admission number">
          <input
            className="cybrez-input"
            value={number}
            maxLength={40}
            onChange={(event) => setNumber(event.target.value)}
          />
        </Field>
        <Field label={isHigher ? "Department" : "Class"}>
          <UnitSelect
            units={units.data ?? []}
            value={unitId}
            onChange={setUnitId}
            required
            allow={(id) =>
              mine.runs("registry") ||
              !!mine.access?.managed_unit_ids.includes(id)
            }
          />
        </Field>
        {isHigher && (
          <>
            <Field label="Programme">
              <select
                className="cybrez-select"
                value={programmeId}
                onChange={(event) => setProgrammeId(event.target.value)}
              >
                <option value="">Not chosen yet</option>
                {programmes.data?.map((programme) => (
                  <option key={programme.public_id} value={programme.public_id}>
                    {programme.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Year of study">
              <input
                className="cybrez-input"
                type="number"
                min="1"
                max="10"
                value={year}
                onChange={(event) => setYear(event.target.value)}
              />
            </Field>
          </>
        )}
        <Field label="Intake (optional)">
          <input
            className="cybrez-input"
            value={intake}
            maxLength={80}
            placeholder="September 2026"
            onChange={(event) => setIntake(event.target.value)}
          />
        </Field>
      </div>
      <ErrorNote message={save.message} />
      <div className="cybrez-module-actions">
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={!unitId || save.isPending}
        >
          {save.isPending ? "Saving..." : "Save record"}
        </button>
        {saved && <span role="status">Saved.</span>}
      </div>
    </form>
  );
}

function StatusForm({
  organizationId,
  student,
}: {
  organizationId: string;
  student: StudentDetail;
}) {
  const [status, setStatus] = useState<StudentStatus>(student.status);
  const [reason, setReason] = useState("");
  const save = useAction(
    () =>
      studentsApi(organizationId).changeStatus(student.user_id, {
        status,
        reason,
      }),
    REFRESH,
    "The status could not be changed.",
  );
  return (
    <form
      className="cybrez-module-form is-row cybrez-delivery-extra"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(undefined, { onSuccess: () => setReason("") });
      }}
    >
      <Field label="Status">
        <select
          className="cybrez-select"
          value={status}
          onChange={(event) => setStatus(event.target.value as StudentStatus)}
        >
          {Object.entries(STUDENT_STATUSES).map(([key, item]) => (
            <option key={key} value={key}>
              {item.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Reason">
        <input
          className="cybrez-input"
          value={reason}
          maxLength={1000}
          required
          disabled={status === student.status}
          onChange={(event) => setReason(event.target.value)}
        />
      </Field>
      <ErrorNote message={save.message} />
      <button
        type="submit"
        className="cybrez-button cybrez-button-secondary"
        disabled={
          status === student.status || !reason.trim() || save.isPending
        }
      >
        Change status
      </button>
    </form>
  );
}

function StudentRecord({
  organizationId,
  userId,
  isHigher,
}: {
  organizationId: string;
  userId: string;
  isHigher: boolean;
}) {
  const student = useQuery({
    queryKey: ["school-student", organizationId, userId],
    queryFn: () => studentsApi(organizationId).student(userId),
  });
  if (!student.data) {
    return student.error ? (
      <ErrorNote message={formatUserFacingError(student.error)} />
    ) : (
      <p className="cybrez-muted">Loading...</p>
    );
  }
  const { courses, history, status } = student.data;
  return (
    <div className="cybrez-delivery-extra">
      <RecordForm
        organizationId={organizationId}
        student={student.data}
        isHigher={isHigher}
      />
      <StatusForm
        key={status}
        organizationId={organizationId}
        student={student.data}
      />
      <div>
        <strong>Courses</strong>
        {courses.length ? (
          <ul>
            {courses.map((course) => (
              <li key={course.course_id}>
                {courseLabel(course)}
                {course.term_name && (
                  <span className="cybrez-muted"> · {course.term_name}</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="cybrez-muted">None yet.</p>
        )}
      </div>
      {history.length > 0 && (
        <details>
          <summary>Status history</summary>
          <ol className="cybrez-history">
            {history.map((change) => (
              <li key={change.created_at}>
                {STUDENT_STATUSES[change.from_status].label} to{" "}
                {STUDENT_STATUSES[change.to_status].label}: “{change.reason}”,{" "}
                {change.actor_name},{" "}
                <time dateTime={change.created_at}>
                  {formatDay(dayKey(change.created_at))}
                </time>
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}

export default function StudentsTab({
  organizationId,
  isHigher,
}: {
  organizationId: string;
  isHigher: boolean;
}) {
  const units = useOrganizationUnits(organizationId);
  const [unitId, setUnitId] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const students = useQuery({
    queryKey: ["school-students", organizationId, unitId, status],
    queryFn: () => studentsApi(organizationId).students(unitId, status),
  });
  const incomplete =
    students.data?.filter((student) => !student.is_complete).length ?? 0;
  return (
    <>
      <InviteStudent organizationId={organizationId} />
      <section className="cybrez-card cybrez-module-panel">
        <h2>Students ({students.data?.length ?? 0})</h2>
        <div className="cybrez-two-columns">
          <Field label="Department or class">
            <UnitSelect
              units={units.data ?? []}
              value={unitId}
              onChange={setUnitId}
              empty="All"
            />
          </Field>
          <Field label="Status">
            <select
              className="cybrez-select"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All</option>
              {Object.entries(STUDENT_STATUSES).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        {incomplete > 0 && (
          <p>
            <StatusPill tone="warning">To be completed</StatusPill>{" "}
            {incomplete === 1
              ? "One record still needs details."
              : `${incomplete} records still need details.`}
          </p>
        )}
        <ErrorNote
          message={students.error ? formatUserFacingError(students.error) : null}
        />
        {students.data?.length === 0 && (
          <p className="cybrez-muted">No students here.</p>
        )}
        <ul className="cybrez-module-list">
          {students.data?.map((student) => (
            <li key={student.user_id}>
              <div>
                <strong>{student.full_name}</strong>
                <span className="cybrez-muted">
                  {[
                    student.admission_number,
                    student.programme_name ?? student.unit_name,
                    student.year && `Year ${student.year}`,
                  ]
                    .filter(Boolean)
                    .join(" · ") || student.email}
                </span>
              </div>
              <div className="cybrez-module-actions">
                {!student.is_complete && (
                  <StatusPill tone="warning">To be completed</StatusPill>
                )}
                <StatusPill tone={STUDENT_STATUSES[student.status].tone}>
                  {STUDENT_STATUSES[student.status].label}
                </StatusPill>
                <button
                  type="button"
                  className="cybrez-button cybrez-button-ghost"
                  aria-expanded={open === student.user_id}
                  aria-label={`Record of ${student.full_name}`}
                  onClick={() =>
                    setOpen(open === student.user_id ? null : student.user_id)
                  }
                >
                  {open === student.user_id ? "Close" : "Open"}
                </button>
              </div>
              {open === student.user_id && (
                <StudentRecord
                  organizationId={organizationId}
                  userId={student.user_id}
                  isHigher={isHigher}
                />
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
