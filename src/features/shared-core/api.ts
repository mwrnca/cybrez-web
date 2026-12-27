import api from "@/lib/axios";
import { MULTIPART } from "@/utils/files";
import type { ConversationSummary } from "@/features/messages/api/messagesApi";

const org = (id: string) => `/organizations/${id}`;

export interface CalendarItem {
  kind: "task" | "deadline" | "event" | "class" | "delivery";
  public_id: string;
  title: string;
  detail: string | null;
  organization_id: string;
  organization_name: string;
  url: string;
  starts_at: string | null;
  ends_at: string | null;
  local_date: string | null;
  local_start: string | null;
  local_end: string | null;
  can_edit: boolean;
}

export interface EventInput {
  title: string;
  description: string | null;
  place: string | null;
  starts_at: string;
  ends_at: string | null;
}

export type OrganizationEvent = EventInput & {
  public_id: string;
  organization_id: string;
};

export const getCalendar = async (start: string, end: string) =>
  (await api.get<CalendarItem[]>("/calendar", { params: { start, end } })).data;

export const getEvent = async (organizationId: string, id: string) =>
  (await api.get<OrganizationEvent>(`${org(organizationId)}/events/${id}`)).data;

export const saveEvent = async (
  organizationId: string,
  id: string | null,
  data: EventInput,
) =>
  id
    ? (await api.put(`${org(organizationId)}/events/${id}`, data)).data
    : (await api.post(`${org(organizationId)}/events`, data)).data;

export const deleteEvent = async (organizationId: string, id: string) =>
  api.delete(`${org(organizationId)}/events/${id}`);

export interface Announcement {
  public_id: string;
  title: string;
  body: string;
  author_name: string;
  created_at: string;
}

export const getAnnouncements = async (organizationId: string) =>
  (await api.get<Announcement[]>(`${org(organizationId)}/announcements`)).data;

export const saveAnnouncement = async (
  organizationId: string,
  id: string | null,
  data: { title: string; body: string },
) =>
  id
    ? (await api.put(`${org(organizationId)}/announcements/${id}`, data)).data
    : (await api.post(`${org(organizationId)}/announcements`, data)).data;

export const deleteAnnouncement = async (organizationId: string, id: string) =>
  api.delete(`${org(organizationId)}/announcements/${id}`);

export interface MessageRecipient {
  user_id: string;
  full_name: string;
  role: string;
}

export const getRecipients = async (organizationId: string) =>
  (
    await api.get<MessageRecipient[]>(
      `${org(organizationId)}/message-recipients`,
    )
  ).data;

export const messageMember = async (
  organizationId: string,
  data: { recipient_id: string; body: string },
) =>
  (
    await api.post<ConversationSummary>(
      `${org(organizationId)}/messages`,
      data,
    )
  ).data;

export interface OrganizationNumbers {
  open_tasks: number;
  overdue_tasks: number;
  upcoming_events: number;
  type_numbers: { key: string; label: string; value: number }[];
}

export const getNumbers = async (organizationId: string) =>
  (await api.get<OrganizationNumbers>(`${org(organizationId)}/dashboard`)).data;

export interface SetupChecklist {
  dismissed: boolean;
  steps: { key: string; title: string; done: boolean; path: string }[];
}

export const getSetup = async (organizationId: string) =>
  (await api.get<SetupChecklist>(`${org(organizationId)}/setup-checklist`)).data;

export const dismissSetup = async (organizationId: string) =>
  (await api.post(`${org(organizationId)}/setup-checklist/dismiss`)).data;

export interface ImportResult {
  ready: number;
  invited: number;
  errors: number;
  rows: {
    row: number;
    email: string;
    role: string;
    department: string;
    position: string;
    job_title: string | null;
    status: "ready" | "invited" | "error";
    message: string;
  }[];
}

export const importMembers = async (
  organizationId: string,
  file: File,
  preview: boolean,
) => {
  const form = new FormData();
  form.append("file", file);
  const path = preview ? "member-import/preview" : "member-import";
  return (
    await api.post<ImportResult>(`${org(organizationId)}/${path}`, form, MULTIPART)
  ).data;
};

export interface AuditLogPage {
  total: number;
  actions: string[];
  items: {
    public_id: string;
    action: string;
    target_type: string;
    description: string;
    user_id: string | null;
    user_name: string;
    created_at: string;
  }[];
}

export const getAuditLog = async (
  organizationId: string,
  params: {
    offset: number;
    limit: number;
    action?: string;
    user_id?: string;
    since?: string;
    until?: string;
  },
) =>
  (await api.get<AuditLogPage>(`${org(organizationId)}/audit-log`, { params }))
    .data;

export interface TaskAttachment {
  public_id: string;
  original_filename: string;
  file_size_bytes: number;
  uploader_name: string;
  created_at: string;
  can_delete: boolean;
}

const files = (taskId: string) => `/tasks/${taskId}/attachments`;

export const getAttachments = async (taskId: string) =>
  (await api.get<TaskAttachment[]>(files(taskId))).data;

export const addAttachment = async (taskId: string, file: File) => {
  const form = new FormData();
  form.append("file", file);
  return (await api.post(files(taskId), form, MULTIPART)).data;
};

export const deleteAttachment = async (taskId: string, id: string) =>
  api.delete(`${files(taskId)}/${id}`);

export const attachmentUrl = (taskId: string, id: string) =>
  `${files(taskId)}/${id}/file`;
