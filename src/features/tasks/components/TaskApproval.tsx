import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { ErrorNote, Field } from "@/components/module";
import { useAuth } from "@/contexts/useAuth";
import { useAction } from "@/hooks/useAction";

import type { TaskWorkspace } from "../api/taskWorkspaceApi";
import { moveTask, type TaskStep } from "../api/tasksApi";

/** The next step for this person: start, hand in, approve or return. */
export default function TaskApproval({ task }: { task: TaskWorkspace }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const step = useAction(
    (name: TaskStep) => moveTask(task.task_public_id, name, text.trim()),
    ["task-workspace", "tasks", "unit-work", "my-day"],
    "This could not be saved.",
  );
  const run = (name: TaskStep) =>
    step.mutate(name, {
      onSuccess: () => {
        setText("");
        void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      },
    });

  if (task.project_completed || task.is_archived) return null;
  const mine = task.assignee?.public_id === user?.public_id;
  const names = task.approvers.map((person) => person.full_name).join(", ");
  const reviewing = task.status === "review";
  const canStart = mine && (task.status === "todo" || task.status === "blocked");
  const canSubmit = mine && task.status !== "done" && !reviewing;
  const canDecide = reviewing && task.can_approve;
  const needsPerson = !task.assignee && task.can_manage;

  if (
    !canSubmit &&
    !reviewing &&
    !needsPerson &&
    !(task.reviewer_feedback && task.status !== "done")
  ) {
    return null;
  }

  return (
    <section className="cybrez-card cybrez-module-panel cybrez-task-step">
      {needsPerson && (
        <p>
          <strong>Nobody does this yet.</strong> Use Edit to choose a person.
        </p>
      )}
      {!reviewing && task.reviewer_feedback && task.status !== "done" && (
        <p className="cybrez-module-text">
          <strong>Returned:</strong> {task.reviewer_feedback}
        </p>
      )}
      {reviewing && (
        <>
          <p>
            <strong>
              {canDecide ? "Waiting for your approval" : "Waiting for approval"}
            </strong>
            {!canDecide && names && <> from {names}</>}
          </p>
          {task.result && (
            <p className="cybrez-module-text">{task.result}</p>
          )}
        </>
      )}
      {(canSubmit || canDecide) && (
        <Field
          label={
            canDecide
              ? "What must change (needed when you return it)"
              : "What did you do?"
          }
        >
          <textarea
            className="cybrez-textarea"
            rows={2}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </Field>
      )}
      <ErrorNote message={step.message} />
      <div className="cybrez-module-actions">
        {canStart && (
          <button
            type="button"
            className="cybrez-button cybrez-button-secondary"
            disabled={step.isPending}
            onClick={() => run("start")}
          >
            Start
          </button>
        )}
        {canSubmit && (
          <button
            type="button"
            className="cybrez-button cybrez-button-primary"
            disabled={step.isPending || !text.trim()}
            onClick={() => run("submit")}
          >
            {task.approvers.length > 0 &&
            (task.needs_approval || !task.organization_unit)
              ? "Hand in for approval"
              : "Finish"}
          </button>
        )}
        {canSubmit && task.needs_approval && names && (
          <span className="cybrez-muted">Goes to {names}</span>
        )}
        {canDecide && (
          <>
            <button
              type="button"
              className="cybrez-button cybrez-button-primary"
              disabled={step.isPending}
              onClick={() => run("approve")}
            >
              Approve
            </button>
            <button
              type="button"
              className="cybrez-button cybrez-button-secondary"
              disabled={step.isPending || !text.trim()}
              onClick={() => run("return")}
            >
              Return
            </button>
          </>
        )}
      </div>
    </section>
  );
}
