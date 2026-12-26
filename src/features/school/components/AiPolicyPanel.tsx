import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { formatUserFacingError } from "@/utils/errorUtils";
import { COURSE_AI_POLICY_LABELS } from "../aiPolicyLabels";
import {
  getSchoolAiPolicy,
  updateSchoolAiPolicy,
  updateSchoolCourseAiPolicy,
  type CourseAiPolicy,
  type SchoolAiPolicy,
  type SchoolCourse,
} from "../api/schoolApi";

type Props = {
  organizationId: string;
  courses: SchoolCourse[];
  canManage: boolean;
  userId?: string;
};

export default function AiPolicyPanel({
  organizationId,
  courses,
  canManage,
  userId,
}: Props) {
  const policyQuery = useQuery({
    queryKey: ["school-ai-policy", organizationId],
    queryFn: () => getSchoolAiPolicy(organizationId),
  });

  if (policyQuery.isLoading) return <p role="status">Loading AI policy...</p>;
  if (policyQuery.isError || !policyQuery.data) {
    return (
      <p className="cybrez-service-error" role="alert">
        Unable to load the AI policy.
      </p>
    );
  }

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <SchoolPolicyForm
        organizationId={organizationId}
        policy={policyQuery.data}
        canManage={canManage}
      />
      {courses.map((course) => (
        <CoursePolicyForm
          key={course.public_id}
          organizationId={organizationId}
          course={course}
          canEdit={canManage || course.lecturer_id === userId}
        />
      ))}
    </div>
  );
}

function SaveMessage({ error, saved }: { error: unknown; saved: boolean }) {
  if (error) {
    return (
      <p className="cybrez-service-error" role="alert">
        {formatUserFacingError(error, "Unable to save the AI policy.")}
      </p>
    );
  }
  return saved ? <p role="status">Saved.</p> : null;
}

function SchoolPolicyForm({
  organizationId,
  policy,
  canManage,
}: {
  organizationId: string;
  policy: SchoolAiPolicy;
  canManage: boolean;
}) {
  const queryClient = useQueryClient();
  const [tools, setTools] = useState(policy.approved_tools.join("\n"));
  const [checkEnabled, setCheckEnabled] = useState(
    policy.ai_writing_check_enabled,
  );
  const save = useMutation({
    mutationFn: () =>
      updateSchoolAiPolicy(organizationId, {
        approved_tools: tools.split("\n"),
        ai_writing_check_enabled: checkEnabled,
      }),
    onSuccess: (data) => {
      setTools(data.approved_tools.join("\n"));
      queryClient.setQueryData(["school-ai-policy", organizationId], data);
    },
  });

  return (
    <section className="cybrez-card" style={{ padding: "1.25rem" }}>
      <h2>School AI policy</h2>
      {canManage ? (
        <form
          style={{ display: "grid", gap: "0.75rem" }}
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <label>
            Approved AI tools (one per line)
            <textarea
              className="cybrez-input"
              rows={4}
              value={tools}
              onChange={(event) => setTools(event.target.value)}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={checkEnabled}
              onChange={(event) => setCheckEnabled(event.target.checked)}
            />{" "}
            Let staff send a submission to an outside AI-writing checker
          </label>
          <p>
            <strong>Warning:</strong> {policy.ai_writing_check_notice}
          </p>
          {policy.ai_writing_check_enabled &&
            !policy.ai_writing_check_available && (
              <p>The check is still off because no checker is set up on the server.</p>
            )}
          <button
            type="submit"
            className="cybrez-button cybrez-button-primary"
            disabled={save.isPending}
          >
            {save.isPending ? "Saving..." : "Save school policy"}
          </button>
          <SaveMessage error={save.error} saved={save.isSuccess} />
        </form>
      ) : (
        <p>
          Approved AI tools:{" "}
          {policy.approved_tools.length
            ? policy.approved_tools.join(", ")
            : "none listed yet"}
        </p>
      )}
    </section>
  );
}

function CoursePolicyForm({
  organizationId,
  course,
  canEdit,
}: {
  organizationId: string;
  course: SchoolCourse;
  canEdit: boolean;
}) {
  const queryClient = useQueryClient();
  const [aiPolicy, setAiPolicy] = useState<CourseAiPolicy>(course.ai_policy);
  const [note, setNote] = useState(course.ai_policy_note ?? "");
  const save = useMutation({
    mutationFn: () =>
      updateSchoolCourseAiPolicy(organizationId, course.public_id, {
        ai_policy: aiPolicy,
        ai_policy_note: note.trim() || null,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["school-courses", organizationId],
      }),
  });

  return (
    <section className="cybrez-card" style={{ padding: "1.25rem" }}>
      <h3>{course.name}</h3>
      {canEdit ? (
        <form
          style={{ display: "grid", gap: "0.75rem" }}
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <label>
            Course AI policy
            <select
              className="cybrez-input"
              value={aiPolicy}
              onChange={(event) =>
                setAiPolicy(event.target.value as CourseAiPolicy)
              }
            >
              {Object.entries(COURSE_AI_POLICY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Extra note for students (optional)
            <textarea
              className="cybrez-input"
              rows={2}
              maxLength={2000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          <button
            type="submit"
            className="cybrez-button cybrez-button-secondary"
            disabled={save.isPending}
          >
            {save.isPending ? "Saving..." : "Save course policy"}
          </button>
          <SaveMessage error={save.error} saved={save.isSuccess} />
        </form>
      ) : (
        <p>
          {COURSE_AI_POLICY_LABELS[course.ai_policy]}
          {course.ai_policy_note && ` ${course.ai_policy_note}`}
        </p>
      )}
    </section>
  );
}
