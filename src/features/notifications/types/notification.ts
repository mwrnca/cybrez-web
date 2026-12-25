export interface Notification {
  public_id: string;
  user_public_id: string;
  title: string;
  message: string;
  type?: string | null;
  reference_id?: string | null;
  invitation_accepted?: boolean | null;
  is_read: boolean;
  created_at: string;
}

export interface NotificationPreferences {
  due_reminders: boolean;
  overdue_reminders: boolean;
  task_assignments: boolean;
  invitations: boolean;
  class_changes: boolean;
  school_assignments: boolean;
  assignment_due_reminders: boolean;
  submission_receipts: boolean;
  submission_feedback: boolean;
  email_enabled: boolean;
  push_enabled: boolean;
}

export type NotificationPreferencesUpdate =
  Partial<NotificationPreferences>;