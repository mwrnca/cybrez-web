import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field } from "@/components/module";
import type { Membership } from "@/features/memberships/types/membership";
import UnitSelect from "@/features/organizations/components/UnitSelect";
import {
  useMyUnits,
  useOrganizationUnits,
} from "@/features/organizations/hooks/useOrganizationUnits";
import { useAction } from "@/hooks/useAction";
import { formatUserFacingError } from "@/utils/errorUtils";

import {
  createSchoolCourse,
  enrollSchoolStudent,
  updateSchoolCourse,
  type SchoolCourse,
} from "../api/schoolApi";
import { studentsApi } from "../api/studentsApi";
import { courseLabel } from "../labels";

const REFRESH = ["school-courses", "school-schedules", "course-people"];

function CourseForm({
  organizationId,
  course,
  staff,
  onDone,
}: {
  organizationId: string;
  course: SchoolCourse | null;
  staff: Membership[];
  onDone: () => void;
}) {
  const units = useOrganizationUnits(organizationId);
  const mine = useMyUnits(organizationId);
  const isAdmin = !!mine.access?.is_admin;
  const [name, setName] = useState(course?.name ?? "");
  const [code, setCode] = useState(course?.code ?? "");
  const [unitId, setUnitId] = useState(course?.unit_id ?? "");
  const [lecturerId, setLecturerId] = useState(course?.lecturer_id ?? "");
  const save = useAction(
    () => {
      const data = {
        name,
        code: code.trim() || null,
        unit_id: unitId || null,
        lecturer_id: lecturerId,
      };
      return course
        ? updateSchoolCourse(organizationId, course.public_id, data)
        : createSchoolCourse(organizationId, data);
    },
    REFRESH,
    "This course could not be saved.",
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
        <Field label="Code (optional)">
          <input
            className="cybrez-input"
            value={code}
            maxLength={20}
            placeholder="LAW 101"
            onChange={(event) => setCode(event.target.value)}
          />
        </Field>
        <Field label="Course name">
          <input
            className="cybrez-input"
            value={name}
            maxLength={160}
            required
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        {!!units.data?.length && (
          <Field label="Department">
            <UnitSelect
              units={units.data}
              value={unitId}
              onChange={setUnitId}
              required={!isAdmin}
              allow={(id) =>
                isAdmin || !!mine.access?.managed_unit_ids.includes(id)
              }
            />
          </Field>
        )}
        <Field label="Lecturer or teacher">
          <select
            className="cybrez-select"
            value={lecturerId}
            required
            onChange={(event) => setLecturerId(event.target.value)}
          >
            <option value="">Choose a person</option>
            {staff.map((member) => (
              <option key={member.user_id} value={member.user_id}>
                {member.user_full_name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <ErrorNote message={save.message} />
      <div className="cybrez-module-actions">
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={save.isPending}
        >
          Save course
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

function CourseStudents({
  organizationId,
  course,
  students,
  level,
}: {
  organizationId: string;
  course: SchoolCourse;
  students: Membership[];
  level: "higher" | "basic" | null;
}) {
  const api = studentsApi(organizationId);
  const mine = useMyUnits(organizationId);
  const units = useOrganizationUnits(organizationId, level === "basic");
  const people = useQuery({
    queryKey: ["course-people", organizationId, course.public_id],
    queryFn: () => api.coursePeople(course.public_id),
  });
  const [studentId, setStudentId] = useState("");
  const [classId, setClassId] = useState("");
  const [note, setNote] = useState("");
  const enroll = useAction(
    () => enrollSchoolStudent(organizationId, course.public_id, studentId),
    REFRESH,
    "This student could not be added.",
  );
  const addClass = useAction(
    () => api.addClass(course.public_id, classId),
    REFRESH,
    "This class could not be added.",
  );
  const here = new Set(people.data?.map((person) => person.user_id));
  const others = students.filter((student) => !here.has(student.user_id));
  // In a university students register. The people who admit them may add one.
  const canAdd = level !== "higher" || mine.isLeader;
  return (
    <div className="cybrez-delivery-extra">
      <ErrorNote
        message={people.error ? formatUserFacingError(people.error) : null}
      />
      {people.data?.length === 0 && (
        <p className="cybrez-muted">No students in this course yet.</p>
      )}
      {!!people.data?.length && (
        <ul>
          {people.data.map((person) => (
            <li key={person.user_id}>
              {person.full_name}
              {person.admission_number && (
                <span className="cybrez-muted"> · {person.admission_number}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      {level === "basic" && !!units.data?.length && (
        <form
          className="cybrez-module-form is-row"
          onSubmit={(event) => {
            event.preventDefault();
            addClass.mutate(undefined, {
              onSuccess: ({ added, already_there }) =>
                setNote(
                  `${added} added${already_there ? `, ${already_there} already here` : ""}.`,
                ),
            });
          }}
        >
          <Field label="Add a whole class">
            <UnitSelect
              units={units.data.filter((unit) => unit.kind === "class")}
              value={classId}
              onChange={setClassId}
              empty="Choose a class"
              required
            />
          </Field>
          <ErrorNote message={addClass.message} />
          <button
            type="submit"
            className="cybrez-button cybrez-button-secondary"
            disabled={!classId || addClass.isPending}
          >
            Add class
          </button>
          {note && <span role="status">{note}</span>}
        </form>
      )}
      {canAdd && others.length > 0 && (
        <form
          className="cybrez-module-form is-row"
          onSubmit={(event) => {
            event.preventDefault();
            enroll.mutate(undefined, { onSuccess: () => setStudentId("") });
          }}
        >
          <Field label="Add one student">
            <select
              className="cybrez-select"
              value={studentId}
              required
              onChange={(event) => setStudentId(event.target.value)}
            >
              <option value="">Choose a student</option>
              {others.map((student) => (
                <option key={student.user_id} value={student.user_id}>
                  {student.user_full_name}
                </option>
              ))}
            </select>
          </Field>
          <ErrorNote message={enroll.message} />
          <button
            type="submit"
            className="cybrez-button cybrez-button-secondary"
            disabled={!studentId || enroll.isPending}
          >
            Add student
          </button>
        </form>
      )}
    </div>
  );
}

export default function CoursesTab({
  organizationId,
  courses,
  members,
  userId,
  level,
}: {
  organizationId: string;
  courses: SchoolCourse[];
  members: Membership[];
  userId?: string;
  level: "higher" | "basic" | null;
}) {
  const mine = useMyUnits(organizationId);
  const isAdmin = !!mine.access?.is_admin;
  const [editing, setEditing] = useState<SchoolCourse | "new" | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const runs = (course: SchoolCourse) =>
    isAdmin ||
    (!!course.unit_id &&
      !!mine.access?.managed_unit_ids.includes(course.unit_id));
  return (
    <section className="cybrez-card cybrez-module-panel">
      <div className="cybrez-module-row">
        <h2>Courses</h2>
        {(isAdmin || !!mine.access?.managed_unit_ids.length) && !editing && (
          <button
            type="button"
            className="cybrez-button cybrez-button-primary"
            onClick={() => setEditing("new")}
          >
            New course
          </button>
        )}
      </div>
      {editing && (
        <CourseForm
          key={editing === "new" ? "new" : editing.public_id}
          organizationId={organizationId}
          course={editing === "new" ? null : editing}
          staff={members.filter((member) => member.role !== "student")}
          onDone={() => setEditing(null)}
        />
      )}
      {courses.length === 0 && (
        <p className="cybrez-muted">No courses have been added.</p>
      )}
      <ul className="cybrez-module-list">
        {courses.map((course) => (
          <li key={course.public_id}>
            <div>
              <strong>{courseLabel(course)}</strong>
              <span className="cybrez-muted">
                {[course.lecturer_name, course.unit_name]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
            <div className="cybrez-module-actions">
              {(runs(course) || course.lecturer_id === userId) && (
                <button
                  type="button"
                  className="cybrez-button cybrez-button-ghost"
                  aria-expanded={open === course.public_id}
                  aria-label={`Students of ${course.name}`}
                  onClick={() =>
                    setOpen(
                      open === course.public_id ? null : course.public_id,
                    )
                  }
                >
                  Students
                </button>
              )}
              {runs(course) && (
                <button
                  type="button"
                  className="cybrez-button cybrez-button-ghost"
                  aria-label={`Change ${course.name}`}
                  onClick={() => setEditing(course)}
                >
                  Change
                </button>
              )}
            </div>
            {open === course.public_id && (
              <CourseStudents
                organizationId={organizationId}
                course={course}
                students={members.filter((member) => member.role === "student")}
                level={level}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
