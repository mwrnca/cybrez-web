import { Link } from "react-router-dom";
import PageState from "@/components/PageState";
import { formatUserFacingError } from "@/utils/errorUtils";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "../hooks/useNotificationPreferences";
import type { NotificationPreferences } from "../types/notification";

const preferenceFields: {
  key: keyof NotificationPreferences;
  label: string;
  description: string;
}[] = [
  {
    key: "due_reminders",
    label: "Tasks due today",
    description: "Show a reminder for tasks due today.",
  },
  {
    key: "overdue_reminders",
    label: "Overdue tasks",
    description: "Show a daily reminder for overdue tasks.",
  },
  {
    key: "task_assignments",
    label: "Task assignments",
    description: "Notify me when a task is assigned to me.",
  },
  {
    key: "invitations",
    label: "Organization invitations",
    description: "Notify me when I receive an invitation.",
  },
  {
    key: "class_changes",
    label: "Class schedule changes",
    description: "Notify me when my class schedule changes.",
  },
  {
    key: "school_assignments",
    label: "New school assignments",
    description: "Notify me when a course posts an assignment.",
  },
  {
    key: "assignment_due_reminders",
    label: "School assignment due dates",
    description: "Remind me about assignments due today when I have not submitted.",
  },
  {
    key: "submission_receipts",
    label: "Submission receipts",
    description: "Notify me when my assignment submission is received.",
  },
  {
    key: "submission_feedback",
    label: "Submission feedback",
    description: "Notify me when a lecturer updates my feedback or grade.",
  },
  {
    key: "email_enabled",
    label: "Email notifications",
    description: "Send email copies using the configured SMTP service; in development, email is written to the server log.",
  },
  {
    key: "push_enabled",
    label: "Push delivery (stub)",
    description: "Record a local push-delivery attempt; no push is sent.",
  },
];

export default function NotificationPreferencesPage() {
  const query = useNotificationPreferences();
  const update = useUpdateNotificationPreferences();

  function changePreference<K extends keyof NotificationPreferences>(
    key: K,
    value: boolean,
  ) {
    update.mutate({ [key]: value });
  }

  return (
    <div className="cybrez-page">
      <div className="cybrez-organizations-page">
        <header className="cybrez-page-header">
          <div>
            <span className="cybrez-badge">Account</span>
            <h1>Notification preferences</h1>
            <p>Choose which updates you receive and whether to also send email.</p>
          </div>
          <Link className="cybrez-button cybrez-button-secondary" to="/notifications">
            Back to notifications
          </Link>
        </header>

        <PageState
          loading={query.isLoading}
          error={query.isError ? query.error : undefined}
          empty={!query.data}
          loadingMessage="Loading preferences..."
          emptyMessage="No notification preferences are available."
          onRetry={() => query.refetch()}
        >
          <section aria-label="Notification preference settings" className="cybrez-card">
            <fieldset className="notification-preferences-list">
              <legend>Updates and delivery</legend>
              {preferenceFields.map(({ key, label, description }) => (
                <label className="notification-preference-row" key={key}>
                  <span>
                    <strong>{label}</strong>
                    <small>{description}</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={query.data?.[key] ?? false}
                    disabled={update.isPending}
                    onChange={(event) => changePreference(key, event.target.checked)}
                  />
                </label>
              ))}
            </fieldset>
            {update.isPending && <p role="status">Saving preferences...</p>}
            {update.isError && (
              <p className="cybrez-form-error" role="alert">
                Could not save preferences: {formatUserFacingError(update.error)}
              </p>
            )}
          </section>
        </PageState>
      </div>
    </div>
  );
}
