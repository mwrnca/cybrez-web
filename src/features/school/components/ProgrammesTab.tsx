import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field, StatusPill } from "@/components/module";
import UnitSelect from "@/features/organizations/components/UnitSelect";
import {
  useMyUnits,
  useOrganizationUnits,
} from "@/features/organizations/hooks/useOrganizationUnits";
import { useAction } from "@/hooks/useAction";
import { formatUserFacingError } from "@/utils/errorUtils";

import type { SchoolCourse } from "../api/schoolApi";
import {
  studentsApi,
  type Programme,
  type ProgrammeCourse,
} from "../api/studentsApi";
import { courseLabel } from "../labels";

const REFRESH = ["school-programmes", "school-programme-courses"];

function ProgrammeForm({
  organizationId,
  programme,
  onDone,
}: {
  organizationId: string;
  programme: Programme | null;
  onDone: () => void;
}) {
  const units = useOrganizationUnits(organizationId);
  const mine = useMyUnits(organizationId);
  const isAdmin = !!mine.access?.is_admin;
  const [name, setName] = useState(programme?.name ?? "");
  const [years, setYears] = useState(String(programme?.years ?? 4));
  const [unitId, setUnitId] = useState(programme?.unit_id ?? "");
  const save = useAction(
    () =>
      studentsApi(organizationId).saveProgramme(programme?.public_id ?? null, {
        name,
        years: Number(years),
        unit_id: unitId || null,
      }),
    REFRESH,
    "This programme could not be saved.",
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
            maxLength={160}
            required
            placeholder="Bachelor of Laws"
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label="How many years">
          <input
            className="cybrez-input"
            type="number"
            min="1"
            max="10"
            value={years}
            required
            onChange={(event) => setYears(event.target.value)}
          />
        </Field>
        <Field label="Department">
          <UnitSelect
            units={units.data ?? []}
            value={unitId}
            onChange={setUnitId}
            required={!isAdmin}
            allow={(id) =>
              isAdmin || !!mine.access?.managed_unit_ids.includes(id)
            }
          />
        </Field>
      </div>
      <ErrorNote message={save.message} />
      <div className="cybrez-module-actions">
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={!name.trim() || save.isPending}
        >
          Save programme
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

function CoursePlan({
  organizationId,
  programme,
  courses,
}: {
  organizationId: string;
  programme: Programme;
  courses: SchoolCourse[];
}) {
  const api = studentsApi(organizationId);
  const plan = useQuery({
    queryKey: ["school-programme-courses", organizationId, programme.public_id],
    queryFn: () => api.programmeCourses(programme.public_id),
  });
  const [courseId, setCourseId] = useState("");
  const [year, setYear] = useState("1");
  const [semester, setSemester] = useState("1");
  const [required, setRequired] = useState(true);
  const add = useAction(
    () =>
      api.saveProgrammeCourse(programme.public_id, courseId, {
        year: Number(year),
        semester: Number(semester),
        is_required: required,
      }),
    REFRESH,
    "This course could not be added.",
  );
  const remove = useAction(
    (id: string) => api.removeProgrammeCourse(programme.public_id, id),
    REFRESH,
    "This course could not be removed.",
  );
  const groups = new Map<string, ProgrammeCourse[]>();
  for (const item of plan.data ?? []) {
    const key = `Year ${item.year}, semester ${item.semester}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  const used = new Set(plan.data?.map((item) => item.course_id));
  return (
    <div className="cybrez-delivery-extra">
      <ErrorNote
        message={
          plan.error ? formatUserFacingError(plan.error) : remove.message
        }
      />
      {plan.data?.length === 0 && (
        <p className="cybrez-muted">
          No courses yet. Students can only register for courses listed here.
        </p>
      )}
      {[...groups]
        .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
        .map(([title, items]) => (
          <div key={title}>
            <strong>{title}</strong>
            <ul>
              {items.map((item) => (
                <li key={item.course_id}>
                  {courseLabel(item)}{" "}
                  <span className="cybrez-muted">
                    · {item.is_required ? "required" : "optional"}
                  </span>
                  {programme.can_manage && (
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-ghost"
                      aria-label={`Take ${item.name} out`}
                      onClick={() => remove.mutate(item.course_id)}
                    >
                      Remove
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      {programme.can_manage && (
        <form
          className="cybrez-module-form is-row cybrez-inline-form"
          onSubmit={(event) => {
            event.preventDefault();
            add.mutate(undefined, { onSuccess: () => setCourseId("") });
          }}
        >
          <Field label="Course">
            <select
              className="cybrez-select"
              value={courseId}
              required
              onChange={(event) => setCourseId(event.target.value)}
            >
              <option value="">Choose a course</option>
              {courses
                .filter((course) => !used.has(course.public_id))
                .map((course) => (
                  <option key={course.public_id} value={course.public_id}>
                    {courseLabel(course)}
                  </option>
                ))}
            </select>
          </Field>
          <Field label="Year">
            <select
              className="cybrez-select"
              value={year}
              onChange={(event) => setYear(event.target.value)}
            >
              {Array.from({ length: programme.years }, (_, index) => (
                <option key={index}>{index + 1}</option>
              ))}
            </select>
          </Field>
          <Field label="Semester">
            <select
              className="cybrez-select"
              value={semester}
              onChange={(event) => setSemester(event.target.value)}
            >
              {["1", "2", "3"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
          <label>
            <input
              type="checkbox"
              checked={required}
              onChange={(event) => setRequired(event.target.checked)}
            />{" "}
            Required
          </label>
          <ErrorNote message={add.message} />
          <button
            type="submit"
            className="cybrez-button cybrez-button-secondary"
            disabled={!courseId || add.isPending}
          >
            Add course
          </button>
        </form>
      )}
    </div>
  );
}

export default function ProgrammesTab({
  organizationId,
  courses,
  canCreate,
}: {
  organizationId: string;
  courses: SchoolCourse[];
  canCreate: boolean;
}) {
  const [editing, setEditing] = useState<Programme | "new" | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const programmes = useQuery({
    queryKey: ["school-programmes", organizationId],
    queryFn: () => studentsApi(organizationId).programmes(),
  });
  const remove = useAction(
    (id: string) => studentsApi(organizationId).deleteProgramme(id),
    REFRESH,
    "This programme could not be deleted.",
  );
  return (
    <section className="cybrez-card cybrez-module-panel">
      <div className="cybrez-module-row">
        <h2>Programmes</h2>
        {canCreate && !editing && (
          <button
            type="button"
            className="cybrez-button cybrez-button-primary"
            onClick={() => setEditing("new")}
          >
            New programme
          </button>
        )}
      </div>
      {editing && (
        <ProgrammeForm
          key={editing === "new" ? "new" : editing.public_id}
          organizationId={organizationId}
          programme={editing === "new" ? null : editing}
          onDone={() => setEditing(null)}
        />
      )}
      <ErrorNote
        message={
          programmes.error
            ? formatUserFacingError(programmes.error)
            : remove.message
        }
      />
      {programmes.data?.length === 0 && (
        <p className="cybrez-muted">
          No programmes yet, such as “Bachelor of Laws”.
        </p>
      )}
      <ul className="cybrez-module-list">
        {programmes.data?.map((programme) => (
          <li key={programme.public_id}>
            <div>
              <strong>{programme.name}</strong>
              <span className="cybrez-muted">
                {[programme.unit_name, `${programme.years} years`]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
            <div className="cybrez-module-actions">
              <StatusPill>
                {programme.student_count}{" "}
                {programme.student_count === 1 ? "student" : "students"}
              </StatusPill>
              <button
                type="button"
                className="cybrez-button cybrez-button-ghost"
                aria-expanded={open === programme.public_id}
                aria-label={`Courses of ${programme.name}`}
                onClick={() =>
                  setOpen(
                    open === programme.public_id ? null : programme.public_id,
                  )
                }
              >
                Courses
              </button>
              {programme.can_manage && (
                <>
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-ghost"
                    aria-label={`Change ${programme.name}`}
                    onClick={() => setEditing(programme)}
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-ghost"
                    aria-label={`Delete ${programme.name}`}
                    onClick={() => {
                      if (window.confirm(`Delete ${programme.name}?`)) {
                        remove.mutate(programme.public_id);
                      }
                    }}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
            {open === programme.public_id && (
              <CoursePlan
                organizationId={organizationId}
                programme={programme}
                courses={courses}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
