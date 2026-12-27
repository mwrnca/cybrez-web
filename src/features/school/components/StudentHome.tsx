import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import { ErrorNote, StatusPill } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { formatMoment } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";

import { studentsApi, type RegistrationOptions } from "../api/studentsApi";
import {
  courseLabel,
  REGISTRATION_STATUSES,
  STUDENT_STATUSES,
} from "../labels";

function RegistrationForm({
  organizationId,
  options,
}: {
  organizationId: string;
  options: RegistrationOptions;
}) {
  const required = options.offered
    .filter((course) => course.is_required && !course.already_taken)
    .map((course) => course.course_id);
  const [chosen, setChosen] = useState<string[]>(() => [
    ...new Set([
      ...required,
      ...(options.registration?.courses.map((course) => course.course_id) ?? []),
    ]),
  ]);
  const send = useAction(
    () => studentsApi(organizationId).register(chosen),
    ["school-registration", "student-home"],
    "Your registration could not be sent.",
  );
  return (
    <form
      className="cybrez-module-panel cybrez-plain"
      onSubmit={(event) => {
        event.preventDefault();
        send.mutate();
      }}
    >
      <ul className="cybrez-module-list">
        {options.offered.map((course) => (
          <li key={course.course_id}>
            <label>
              <input
                type="checkbox"
                checked={
                  course.already_taken || chosen.includes(course.course_id)
                }
                disabled={course.already_taken || course.is_required}
                onChange={(event) =>
                  setChosen(
                    event.target.checked
                      ? [...chosen, course.course_id]
                      : chosen.filter((id) => id !== course.course_id),
                  )
                }
              />{" "}
              {courseLabel(course)}{" "}
              <span className="cybrez-muted">· {course.lecturer_name}</span>
            </label>
            <StatusPill
              tone={
                course.already_taken
                  ? "success"
                  : course.is_required
                    ? "info"
                    : "neutral"
              }
            >
              {course.already_taken
                ? "You have it"
                : course.is_required
                  ? "Required"
                  : "Optional"}
            </StatusPill>
          </li>
        ))}
      </ul>
      <ErrorNote message={send.message} />
      <div>
        <button
          type="submit"
          className="cybrez-button cybrez-button-primary"
          disabled={!chosen.length || send.isPending}
        >
          {send.isPending ? "Sending..." : "Send for approval"}
        </button>
      </div>
    </form>
  );
}

function RegistrationCard({ organizationId }: { organizationId: string }) {
  const options = useQuery({
    queryKey: ["school-registration", organizationId],
    queryFn: () => studentsApi(organizationId).registrationOptions(),
  });
  if (!options.data) {
    return options.error ? (
      <ErrorNote message={formatUserFacingError(options.error)} />
    ) : null;
  }
  const { registration, term, problem, can_register, offered } = options.data;
  return (
    <section className="cybrez-card cybrez-module-panel">
      <div className="cybrez-module-row">
        <h2>Register for courses{term && `: ${term.name}`}</h2>
        {registration && (
          <StatusPill tone={REGISTRATION_STATUSES[registration.status].tone}>
            {REGISTRATION_STATUSES[registration.status].label}
          </StatusPill>
        )}
      </div>
      {registration?.status === "returned" && registration.note && (
        <p className="cybrez-module-text">
          <strong>{registration.decided_by_name ?? "Your head"} wrote:</strong>{" "}
          {registration.note}
        </p>
      )}
      {can_register ? (
        offered.length ? (
          <RegistrationForm
            key={registration?.decided_at ?? "new"}
            organizationId={organizationId}
            options={options.data}
          />
        ) : (
          <p className="cybrez-muted">
            No courses are offered for your year in this semester yet.
          </p>
        )
      ) : (
        <>
          {problem && <p className="cybrez-muted">{problem}</p>}
          {registration?.status === "submitted" && (
            <ul>
              {registration.courses.map((course) => (
                <li key={course.course_id}>{courseLabel(course)}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

/** What a student sees first: my programme, courses, today, due and grades. */
export default function StudentHome({
  organizationId,
  canRegister,
}: {
  organizationId: string;
  canRegister: boolean;
}) {
  const home = useQuery({
    queryKey: ["student-home", organizationId],
    queryFn: () => studentsApi(organizationId).home(),
  });
  if (home.isLoading) return <p className="cybrez-muted">Loading...</p>;
  if (!home.data) {
    return <ErrorNote message={formatUserFacingError(home.error)} />;
  }
  const { student, term, courses, classes_today, due, feedback } = home.data;
  const status = STUDENT_STATUSES[student.status];
  return (
    <>
      <section className="cybrez-card cybrez-module-panel">
        <div className="cybrez-module-row">
          <h2>{student.programme_name ?? student.unit_name ?? "My studies"}</h2>
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
        </div>
        <p className="cybrez-muted">
          {[
            student.year && `Year ${student.year}`,
            student.programme_name && student.unit_name,
            student.admission_number,
            term?.name,
          ]
            .filter(Boolean)
            .join(" · ") || "The school has not filled in your details yet."}
        </p>
        {student.status !== "active" && (
          <p>
            You can still read your old work, but you cannot register or hand in
            work now.
          </p>
        )}
      </section>

      {canRegister && <RegistrationCard organizationId={organizationId} />}

      <div className="cybrez-two-columns">
        <section className="cybrez-card cybrez-module-panel">
          <h2>Today's classes</h2>
          {classes_today.length ? (
            <ul className="cybrez-module-list">
              {classes_today.map((item) => (
                <li key={item.start_time + item.course_name}>
                  <div>
                    <strong>{item.course_name}</strong>
                    <span className="cybrez-muted">
                      {item.start_time.slice(0, 5)} to{" "}
                      {item.end_time.slice(0, 5)} · {item.room_name}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cybrez-muted">No classes today.</p>
          )}
        </section>
        <section className="cybrez-card cybrez-module-panel">
          <h2>What is due</h2>
          {due.length ? (
            <ul className="cybrez-module-list">
              {due.map((item) => (
                <li key={item.assignment_id}>
                  <div>
                    <strong>{item.title}</strong>
                    <span className="cybrez-muted">{item.course_name}</span>
                  </div>
                  <StatusPill
                    tone={
                      dayjs(item.due_at).diff(dayjs(), "day") < 2
                        ? "warning"
                        : "neutral"
                    }
                  >
                    {formatMoment(item.due_at)}
                  </StatusPill>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cybrez-muted">Nothing to hand in.</p>
          )}
        </section>
      </div>

      <section className="cybrez-card cybrez-module-panel">
        <h2>My courses</h2>
        {courses.length ? (
          <ul className="cybrez-module-list">
            {courses.map((course) => (
              <li key={course.course_id}>
                <div>
                  <strong>{courseLabel(course)}</strong>
                  <span className="cybrez-muted">{course.lecturer_name}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cybrez-muted">You have no courses yet.</p>
        )}
      </section>

      {feedback.length > 0 && (
        <section className="cybrez-card cybrez-module-panel">
          <h2>My grades and feedback</h2>
          <ul className="cybrez-module-list">
            {feedback.map((item) => (
              <li key={item.assignment_id}>
                <div>
                  <strong>{item.title}</strong>
                  <span className="cybrez-muted">{item.course_name}</span>
                  {item.feedback && (
                    <p className="cybrez-module-text">{item.feedback}</p>
                  )}
                </div>
                {item.grade !== null && (
                  <StatusPill tone="info">{Number(item.grade)}</StatusPill>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
