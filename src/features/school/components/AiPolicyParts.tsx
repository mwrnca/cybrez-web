import { useState } from "react";

import type {
  CourseAiPolicy,
  SchoolCourse,
  SchoolSubmissionVersion,
  StudentAiDeclaration,
} from "../api/schoolApi";
import { COURSE_AI_POLICY_LABELS } from "../aiPolicyLabels";

export function CourseAiPolicyText({ course }: { course: SchoolCourse }) {
  return (
    <p>
      <strong>AI policy:</strong> {COURSE_AI_POLICY_LABELS[course.ai_policy]}
      {course.ai_policy_note && ` ${course.ai_policy_note}`}
    </p>
  );
}

export function AiDeclarationSummary({
  version,
  approvedTools,
}: {
  version: SchoolSubmissionVersion;
  approvedTools: string[];
}) {
  if (version.ai_used === null) {
    return <p>Student declaration: none (handed in before declarations).</p>;
  }
  if (!version.ai_used) {
    return <p>Student declaration: no AI used.</p>;
  }
  const approved = new Set(approvedTools.map((tool) => tool.toLowerCase()));
  const tools = (version.ai_tools_used ?? []).map((tool) =>
    approved.has(tool.toLowerCase()) ? tool : `${tool} (not on approved list)`,
  );
  const policy: CourseAiPolicy = version.ai_policy_at_submission ?? "not_set";
  return (
    <p>
      Student declaration: AI was used.
      {tools.length > 0 && ` Tools: ${tools.join(", ")}.`}
      {version.ai_usage_note && ` Note: ${version.ai_usage_note}`} Policy when
      submitted: {COURSE_AI_POLICY_LABELS[policy]}
    </p>
  );
}

export function SubmissionForm({
  accept,
  resubmitting,
  approvedTools,
  saving,
  onSubmit,
}: {
  accept: string;
  resubmitting: boolean;
  approvedTools: string[];
  saving: boolean;
  onSubmit: (file: File, declaration: StudentAiDeclaration) => void;
}) {
  const [aiUsed, setAiUsed] = useState<boolean | null>(null);
  const [tools, setTools] = useState<string[]>([]);
  const [otherTools, setOtherTools] = useState("");
  const [note, setNote] = useState("");
  const allTools = [
    ...tools,
    ...otherTools
      .split(",")
      .map((tool) => tool.trim())
      .filter(Boolean),
  ];
  const incomplete =
    aiUsed === null || (aiUsed && allTools.length === 0 && !note.trim());

  return (
    <form
      style={{ display: "grid", gap: "0.75rem", marginTop: "0.75rem" }}
      onSubmit={(event) => {
        event.preventDefault();
        const file = new FormData(event.currentTarget).get("file");
        if (!(file instanceof File) || !file.name || aiUsed === null) return;
        onSubmit(file, {
          ai_used: aiUsed,
          ai_tools_used: allTools,
          ai_usage_note: note.trim(),
        });
      }}
    >
      <label>
        {resubmitting ? "Resubmit file" : "Upload submission"}
        <input type="file" name="file" accept={accept} required />
      </label>
      <fieldset>
        <legend>Did you use AI tools for this work?</legend>
        <label>
          <input
            type="radio"
            name="ai_used"
            required
            checked={aiUsed === false}
            onChange={() => setAiUsed(false)}
          />{" "}
          No, I did not use AI
        </label>
        <br />
        <label>
          <input
            type="radio"
            name="ai_used"
            required
            checked={aiUsed === true}
            onChange={() => setAiUsed(true)}
          />{" "}
          Yes, I used AI
        </label>
        {aiUsed && (
          <div style={{ display: "grid", gap: "0.5rem", marginTop: "0.5rem" }}>
            {approvedTools.map((tool) => (
              <label key={tool}>
                <input
                  type="checkbox"
                  checked={tools.includes(tool)}
                  onChange={(event) =>
                    setTools((current) =>
                      event.target.checked
                        ? [...current, tool]
                        : current.filter((item) => item !== tool),
                    )
                  }
                />{" "}
                {tool}
              </label>
            ))}
            <label>
              Other tools (separate with commas)
              <input
                className="cybrez-input"
                value={otherTools}
                onChange={(event) => setOtherTools(event.target.value)}
              />
            </label>
            <label>
              How did you use AI?
              <textarea
                className="cybrez-input"
                rows={2}
                maxLength={2000}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </label>
          </div>
        )}
      </fieldset>
      <button
        type="submit"
        className="cybrez-button cybrez-button-primary"
        disabled={saving || incomplete}
      >
        {saving ? "Submitting..." : "Submit work"}
      </button>
    </form>
  );
}
