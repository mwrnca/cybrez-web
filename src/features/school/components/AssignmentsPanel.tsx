import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { formatUserFacingError } from "@/utils/errorUtils";
import {
  AiDeclarationSummary,
  CourseAiPolicyText,
  SubmissionForm,
} from "./AiPolicyParts";
import {
  createSchoolAssignment,
  downloadSchoolSubmissionVersion,
  getSchoolIntegrityReports,
  getMySchoolSubmission,
  getSchoolAiPolicy,
  getSchoolAssignments,
  getSchoolSubmissions,
  runSchoolAiWritingCheck,
  submitSchoolAssignment,
  updateSchoolIntegrityReportReview,
  updateSchoolSubmissionFeedback,
  type SchoolAssignment,
  type SchoolCourse,
  type SchoolIntegrityReport,
  type SchoolSubmissionListItem,
  type StudentAiDeclaration,
} from "../api/schoolApi";

type Props = {
  organizationId: string;
  courses: SchoolCourse[];
  student: boolean;
  canManage: boolean;
  userId?: string;
};

function AssignmentCourseSection({
  organizationId,
  course,
  student,
  canManage,
  userId,
}: {
  organizationId: string;
  course: SchoolCourse;
  student: boolean;
  canManage: boolean;
  userId?: string;
}) {
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const assignmentsQuery = useQuery({
    queryKey: ["school-assignments", organizationId, course.public_id],
    queryFn: () => getSchoolAssignments(organizationId, course.public_id),
  });
  const createAssignment = useMutation({
    mutationFn: (data: {
      title: string;
      instructions: string;
      due_at: string;
      allowed_file_types: string[];
      max_file_size_bytes: number;
    }) => createSchoolAssignment(organizationId, course.public_id, data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["school-assignments", organizationId, course.public_id],
      });
      setCreating(false);
      setErrorMessage(null);
    },
    onError: (error) =>
      setErrorMessage(
        formatUserFacingError(error, "Unable to create the assignment."),
      ),
  });

  const canCreate = canManage || course.lecturer_id === userId;

  return (
    <section className="cybrez-card" style={{ padding: "1.25rem" }}>
      <header className="cybrez-section-header">
        <div>
          <h3>{course.name}</h3>
          {!student && <p>Lecturer: {course.lecturer_name}</p>}
          <CourseAiPolicyText course={course} />
        </div>
        {canCreate && (
          <button
            type="button"
            className="cybrez-button cybrez-button-secondary"
            onClick={() => setCreating((value) => !value)}
          >
            {creating ? "Cancel" : "Create assignment"}
          </button>
        )}
      </header>

      {creating && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const dueValue = String(form.get("due_at") ?? "");
            const maxSizeMb = Number(form.get("max_size_mb"));
            const allowedTypes = String(form.get("file_types") ?? "")
              .split(",")
              .map((type) => type.trim().toLowerCase())
              .filter(Boolean);
            createAssignment.mutate({
              title: String(form.get("title") ?? ""),
              instructions: String(form.get("instructions") ?? ""),
              due_at: new Date(dueValue).toISOString(),
              allowed_file_types: allowedTypes,
              max_file_size_bytes: Math.round(maxSizeMb * 1024 * 1024),
            });
          }}
          style={{ display: "grid", gap: "0.75rem", margin: "1rem 0" }}
        >
          <input
            className="cybrez-input"
            name="title"
            aria-label="Assignment title"
            placeholder="Assignment title"
            maxLength={200}
            required
          />
          <textarea
            className="cybrez-input"
            name="instructions"
            aria-label="Assignment instructions"
            placeholder="Instructions"
            rows={4}
            required
          />
          <label>
            Due date and time
            <input
              className="cybrez-input"
              name="due_at"
              type="datetime-local"
              required
            />
          </label>
          <label>
            Allowed file types (comma-separated)
            <input
              className="cybrez-input"
              name="file_types"
              defaultValue="pdf, docx, txt"
              required
            />
          </label>
          <label>
            Maximum file size (MB)
            <input
              className="cybrez-input"
              name="max_size_mb"
              type="number"
              min="0.01"
              max="100"
              step="0.01"
              defaultValue="10"
              required
            />
          </label>
          <button
            type="submit"
            className="cybrez-button cybrez-button-primary"
            disabled={createAssignment.isPending}
          >
            {createAssignment.isPending ? "Creating..." : "Save assignment"}
          </button>
        </form>
      )}

      {errorMessage && (
        <p className="cybrez-service-error" role="alert">
          {errorMessage}
        </p>
      )}
      {assignmentsQuery.isLoading ? (
        <p>Loading assignments...</p>
      ) : assignmentsQuery.isError ? (
        <p className="cybrez-service-error" role="alert">
          Unable to load this course's assignments.
        </p>
      ) : assignmentsQuery.data?.length ? (
        <ul style={{ display: "grid", gap: "0.75rem", padding: 0 }}>
          {assignmentsQuery.data.map((assignment) => (
            <li key={assignment.public_id} style={{ listStyle: "none" }}>
              <AssignmentCard
                organizationId={organizationId}
                assignment={assignment}
                student={student}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p>No assignments have been created for this course.</p>
      )}
    </section>
  );
}

function AssignmentCard({
  organizationId,
  assignment,
  student,
}: {
  organizationId: string;
  assignment: SchoolAssignment;
  student: boolean;
}) {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const submissionQuery = useQuery({
    queryKey: ["my-school-submission", organizationId, assignment.public_id],
    queryFn: () => getMySchoolSubmission(organizationId, assignment.public_id),
    enabled: student,
  });
  const rosterQuery = useQuery({
    queryKey: ["school-submissions", organizationId, assignment.public_id],
    queryFn: () => getSchoolSubmissions(organizationId, assignment.public_id),
    enabled: !student,
  });
  const integrityReportsQuery = useQuery({
    queryKey: ["school-integrity-reports", organizationId, assignment.public_id],
    queryFn: () =>
      getSchoolIntegrityReports(organizationId, assignment.public_id),
    enabled: !student,
  });
  const aiPolicyQuery = useQuery({
    queryKey: ["school-ai-policy", organizationId],
    queryFn: () => getSchoolAiPolicy(organizationId),
  });
  const submitFile = useMutation({
    mutationFn: ({
      file,
      declaration,
    }: {
      file: File;
      declaration: StudentAiDeclaration;
    }) =>
      submitSchoolAssignment(
        organizationId,
        assignment.public_id,
        file,
        declaration,
      ),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["my-school-submission", organizationId, assignment.public_id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["school-assignments", organizationId, assignment.course_id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["school-submissions", organizationId, assignment.public_id],
        }),
      ]);
      setErrorMessage(null);
    },
    onError: (error) =>
      setErrorMessage(
        formatUserFacingError(error, "Unable to submit this file."),
      ),
  });
  const updateFeedback = useMutation({
    mutationFn: ({
      submissionId,
      feedback,
      grade,
    }: {
      submissionId: string;
      feedback: string;
      grade: number | null;
    }) =>
      updateSchoolSubmissionFeedback(organizationId, submissionId, {
        feedback: feedback || null,
        grade,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["school-submissions", organizationId, assignment.public_id],
      });
      setErrorMessage(null);
    },
    onError: (error) =>
      setErrorMessage(
        formatUserFacingError(error, "Unable to save feedback and grade."),
      ),
  });
  const reviewIntegrityReport = useMutation({
    mutationFn: ({
      reportId,
      reviewStatus,
      reviewNote,
    }: {
      reportId: string;
      reviewStatus: "reviewed" | "dismissed";
      reviewNote: string | null;
    }) =>
      updateSchoolIntegrityReportReview(organizationId, reportId, {
        review_status: reviewStatus,
        review_note: reviewNote,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["school-integrity-reports", organizationId, assignment.public_id],
      });
      setErrorMessage(null);
    },
    onError: (error) =>
      setErrorMessage(
        formatUserFacingError(error, "Unable to update the integrity review."),
      ),
  });

  const runAiCheck = useMutation({
    mutationFn: (reportId: string) =>
      runSchoolAiWritingCheck(organizationId, reportId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["school-integrity-reports", organizationId, assignment.public_id],
      });
      setErrorMessage(null);
    },
    onError: (error) =>
      setErrorMessage(
        formatUserFacingError(error, "Unable to run the AI-writing check."),
      ),
  });

  async function download(submissionId: string, versionId: string, filename: string) {
    try {
      const file = await downloadSchoolSubmissionVersion(
        organizationId,
        submissionId,
        versionId,
      );
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        formatUserFacingError(error, "Unable to download this submission."),
      );
    }
  }

  const submission = submissionQuery.data;
  const canResubmit =
    !submission || new Date(assignment.due_at).getTime() > Date.now();

  return (
    <article style={{ borderTop: "1px solid var(--color-border)", paddingTop: "0.75rem" }}>
      <h4>{assignment.title}</h4>
      <p>{assignment.instructions}</p>
      <p>
        Due {new Date(assignment.due_at).toLocaleString()} · Files:{" "}
        {assignment.allowed_file_types.join(", ")} · Max{" "}
        {Math.ceil(assignment.max_file_size_bytes / (1024 * 1024))} MB
      </p>

      {student ? (
        submissionQuery.isLoading ? (
          <p>Loading your submission...</p>
        ) : submissionQuery.isError ? (
          <p className="cybrez-service-error" role="alert">
            Unable to load your submission.
          </p>
        ) : (
          <>
            <p>
              Status:{" "}
              <strong>
                {submission?.submission_status ?? assignment.submission_status}
              </strong>
            </p>
            {submission?.versions.map((version) => (
              <button
                key={version.public_id}
                type="button"
                className="cybrez-button cybrez-button-ghost"
                onClick={() =>
                  download(
                    submission.public_id,
                    version.public_id,
                    version.original_filename,
                  )
                }
              >
                Version {version.version_number}: {version.original_filename}
              </button>
            ))}
            {submission?.feedback && <p>Feedback: {submission.feedback}</p>}
            {submission?.grade && <p>Grade: {submission.grade}</p>}
            {canResubmit && (
              <SubmissionForm
                key={submission?.versions.length ?? 0}
                accept={assignment.allowed_file_types.join(",")}
                resubmitting={!!submission}
                approvedTools={aiPolicyQuery.data?.approved_tools ?? []}
                saving={submitFile.isPending}
                onSubmit={(file, declaration) =>
                  submitFile.mutate({ file, declaration })
                }
              />
            )}
          </>
        )
      ) : rosterQuery.isLoading ? (
        <p>Loading submissions...</p>
      ) : rosterQuery.isError ? (
        <p className="cybrez-service-error" role="alert">
          Unable to load student submissions.
        </p>
      ) : (
        <>
          {integrityReportsQuery.isLoading && (
            <p>Loading integrity reports...</p>
          )}
          {integrityReportsQuery.isError && (
            <p className="cybrez-service-error" role="alert">
              Unable to load integrity reports.
            </p>
          )}
          <ul>
            {rosterQuery.data?.map((row) => (
              <li key={row.student_id} style={{ margin: "0.75rem 0" }}>
                <strong>{row.student_name}</strong> — {row.submission_status}
                {row.latest_version && row.submission_id && (
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-ghost"
                    onClick={() =>
                      download(
                        row.submission_id!,
                        row.latest_version!.public_id,
                        row.latest_version!.original_filename,
                      )
                    }
                  >
                    Download {row.latest_version.original_filename}
                  </button>
                )}
                {row.latest_version && (
                  <AiDeclarationSummary
                    version={row.latest_version}
                    approvedTools={aiPolicyQuery.data?.approved_tools ?? []}
                  />
                )}
                {row.submission_id && (
                  <StaffFeedbackForm
                    row={row}
                    saving={updateFeedback.isPending}
                    onSave={(feedback, grade) =>
                      updateFeedback.mutate({
                        submissionId: row.submission_id!,
                        feedback,
                        grade,
                      })
                    }
                  />
                )}
                {integrityReportsQuery.data
                  ?.filter((report) => report.submission_id === row.submission_id)
                  .map((report) => (
                    <IntegrityReportReview
                      key={report.public_id}
                      report={report}
                      saving={reviewIntegrityReport.isPending}
                      aiCheckAvailable={
                        aiPolicyQuery.data?.ai_writing_check_available ?? false
                      }
                      aiChecking={runAiCheck.isPending}
                      onAiCheck={() => runAiCheck.mutate(report.public_id)}
                      onSave={(reviewStatus, reviewNote) =>
                        reviewIntegrityReport.mutate({
                          reportId: report.public_id,
                          reviewStatus,
                          reviewNote,
                        })
                      }
                    />
                  ))}
              </li>
            ))}
          </ul>
        </>
      )}
      {errorMessage && (
        <p className="cybrez-service-error" role="alert">
          {errorMessage}
        </p>
      )}
    </article>
  );
}

function StaffFeedbackForm({
  row,
  saving,
  onSave,
}: {
  row: SchoolSubmissionListItem;
  saving: boolean;
  onSave: (feedback: string, grade: number | null) => void;
}) {
  const [feedback, setFeedback] = useState("");
  const [grade, setGrade] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(feedback, grade ? Number(grade) : null);
      }}
      style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}
    >
      <input
        className="cybrez-input"
        aria-label={`Feedback for ${row.student_name}`}
        placeholder="Feedback"
        value={feedback}
        onChange={(event) => setFeedback(event.target.value)}
      />
      <input
        className="cybrez-input"
        aria-label={`Grade for ${row.student_name}`}
        type="number"
        min="0"
        max="100"
        step="0.01"
        placeholder="Grade"
        value={grade}
        onChange={(event) => setGrade(event.target.value)}
      />
      <button
        className="cybrez-button cybrez-button-secondary"
        type="submit"
        disabled={saving}
      >
        Save
      </button>
    </form>
  );
}

function IntegrityReportReview({
  report,
  saving,
  aiCheckAvailable,
  aiChecking,
  onAiCheck,
  onSave,
}: {
  report: SchoolIntegrityReport;
  saving: boolean;
  aiCheckAvailable: boolean;
  aiChecking: boolean;
  onAiCheck: () => void;
  onSave: (
    status: "reviewed" | "dismissed",
    note: string | null,
  ) => void;
}) {
  const [note, setNote] = useState(report.review_note ?? "");
  const scope =
    report.matching_scope === "same_assignment"
      ? "another submission for this assignment"
      : report.matching_scope === "earlier_school_submission"
        ? "an earlier submission in this school"
        : "earlier submissions in this school";

  return (
    <section
      aria-label={`Integrity report for ${report.student_name}`}
      style={{
        borderLeft: "3px solid var(--color-border)",
        marginTop: "0.75rem",
        padding: "0.5rem 0.75rem",
      }}
    >
      <h5>
        Version {report.version_number}: {report.original_filename} ·{" "}
        {Number(report.similarity_percent).toFixed(2)}% similarity
      </h5>
      <p>
        This report needs human review. Similarity is a review aid, not a
        verdict; common wording can match by coincidence.
      </p>
      {report.matching_scope && <p>Compared with {scope}.</p>}
      {report.analysis_note && <p>{report.analysis_note}</p>}
      {report.matching_passages.length > 0 ? (
        <ul aria-label="Matching passages">
          {report.matching_passages.map((passage, index) => (
            <li key={`${report.public_id}-${index}`}>
              <blockquote>{passage}</blockquote>
            </li>
          ))}
        </ul>
      ) : (
        <p>No matching passages were identified.</p>
      )}
      {(aiCheckAvailable || report.ai_check_score_percent !== null) && (
        <div>
          <p>
            <strong>Warning:</strong> {report.ai_check_notice}
          </p>
          {report.ai_check_score_percent !== null && (
            <p>
              AI-writing score from {report.ai_check_provider}:{" "}
              {Number(report.ai_check_score_percent).toFixed(2)}%. Needs human
              review.
            </p>
          )}
          {aiCheckAvailable && (
            <button
              type="button"
              className="cybrez-button cybrez-button-ghost"
              disabled={aiChecking}
              onClick={onAiCheck}
            >
              {aiChecking
                ? "Checking..."
                : "Send this text to the AI-writing checker"}
            </button>
          )}
        </div>
      )}
      <p>Review status: {report.review_status.replaceAll("_", " ")}</p>
      <label>
        Review note
        <textarea
          className="cybrez-input"
          value={note}
          maxLength={20000}
          rows={2}
          onChange={(event) => setNote(event.target.value)}
        />
      </label>
      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
        <button
          type="button"
          className="cybrez-button cybrez-button-secondary"
          disabled={saving}
          onClick={() => onSave("reviewed", note || null)}
        >
          Mark reviewed
        </button>
        <button
          type="button"
          className="cybrez-button cybrez-button-ghost"
          disabled={saving}
          onClick={() => onSave("dismissed", note || null)}
        >
          Dismiss report
        </button>
      </div>
    </section>
  );
}

export default function AssignmentsPanel({
  organizationId,
  courses,
  student,
  canManage,
  userId,
}: Props) {
  const visibleCourses = student
    ? courses
    : courses.filter(
        (course) => canManage || course.lecturer_id === userId,
      );

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <header>
        <h2>{student ? "My assignments" : "Course assignments"}</h2>
        <p>
          {student
            ? "Check due dates, submission status, and feedback."
            : "Create assignments and review course submissions."}
        </p>
      </header>
      {visibleCourses.length ? (
        visibleCourses.map((course) => (
          <AssignmentCourseSection
            key={course.public_id}
            organizationId={organizationId}
            course={course}
            student={student}
            canManage={canManage}
            userId={userId}
          />
        ))
      ) : (
        <p>No courses are available for assignments.</p>
      )}
    </div>
  );
}
