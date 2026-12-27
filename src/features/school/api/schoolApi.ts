import api from "@/lib/axios";

export type CourseAiPolicy =
  | "not_set"
  | "not_allowed"
  | "allowed_with_disclosure"
  | "allowed";

export interface SchoolAiPolicy {
  approved_tools: string[];
  ai_writing_check_enabled: boolean;
  ai_writing_check_available: boolean;
  ai_writing_check_notice: string;
}

export interface StudentAiDeclaration {
  ai_used: boolean;
  ai_tools_used: string[];
  ai_usage_note: string;
}

export interface SchoolRoom {
  public_id: string;
  organization_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface SchoolCourse {
  public_id: string;
  organization_id: string;
  name: string;
  code: string | null;
  unit_id: string | null;
  unit_name: string | null;
  lecturer_id: string;
  lecturer_name: string;
  ai_policy: CourseAiPolicy;
  ai_policy_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface SchoolCourseEnrollment {
  public_id: string;
  course_id: string;
  student_id: string;
  created_at: string;
}

export interface SchoolStudentDirectInvite {
  invitation_id: string;
  acceptance_url: string;
  conversation_id: string;
}

export interface SchoolAssignment {
  public_id: string;
  organization_id: string;
  course_id: string;
  course_name: string;
  title: string;
  instructions: string;
  due_at: string;
  allowed_file_types: string[];
  max_file_size_bytes: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  submission_status: "submitted" | "late" | "missing" | null;
  submitted_at: string | null;
}

export interface SchoolSubmissionVersion {
  public_id: string;
  version_number: number;
  original_filename: string;
  content_type: string;
  file_size_bytes: number;
  uploaded_at: string;
  ai_used: boolean | null;
  ai_tools_used: string[] | null;
  ai_usage_note: string | null;
  ai_policy_at_submission: CourseAiPolicy | null;
}

export interface SchoolSubmission {
  public_id: string;
  assignment_id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  submitted_at: string;
  submission_status: "submitted" | "late";
  grade: string | null;
  feedback: string | null;
  versions: SchoolSubmissionVersion[];
}

export interface SchoolSubmissionListItem {
  submission_id: string | null;
  student_id: string;
  student_name: string;
  student_email: string;
  submission_status: "submitted" | "late" | "missing";
  submitted_at: string | null;
  latest_version: SchoolSubmissionVersion | null;
}

export interface SchoolIntegrityReport {
  public_id: string;
  submission_id: string;
  submission_version_id: string;
  assignment_id: string;
  student_id: string;
  student_name: string;
  version_number: number;
  original_filename: string;
  similarity_percent: string;
  matching_scope: "same_assignment" | "earlier_school_submission" | null;
  matching_passages: string[];
  analysis_status:
    | "complete"
    | "incomplete"
    | "no_text"
    | "extraction_error";
  analysis_note: string | null;
  ai_check_score_percent: string | null;
  ai_check_provider: string | null;
  ai_checked_at: string | null;
  ai_check_notice: string;
  review_status: "needs_human_review" | "reviewed" | "dismissed";
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface SchoolSchedule {
  public_id: string;
  organization_id: string;
  course_id: string;
  course_name: string;
  room_id: string;
  room_name: string;
  /** Empty: every week of the year. */
  term_id: string | null;
  term_name: string | null;
  lecturer_id: string;
  lecturer_name: string;
  weekday: number;
  start_time: string;
  end_time: string;
  created_at: string;
  updated_at: string;
}

export interface SchoolEvent {
  public_id: string;
  organization_id: string;
  title: string;
  event_date: string;
  event_time: string;
  place: string;
  created_at: string;
  updated_at: string;
}

export interface SchoolRoomPayload {
  name: string;
}

export interface SchoolCoursePayload {
  name: string;
  code?: string | null;
  unit_id?: string | null;
  lecturer_id: string;
}

export interface SchoolSchedulePayload {
  term_id?: string | null;
  course_id: string;
  room_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
}

export interface SchoolEventPayload {
  title: string;
  event_date: string;
  event_time: string;
  place: string;
}

export async function getSchoolRooms(
  organizationId: string,
): Promise<SchoolRoom[]> {
  const response = await api.get<SchoolRoom[]>(
    `/organizations/${organizationId}/school/rooms`,
  );
  return response.data;
}

export async function createSchoolRoom(
  organizationId: string,
  data: SchoolRoomPayload,
): Promise<SchoolRoom> {
  const response = await api.post<SchoolRoom>(
    `/organizations/${organizationId}/school/rooms`,
    data,
  );
  return response.data;
}

export async function updateSchoolRoom(
  organizationId: string,
  roomId: string,
  data: SchoolRoomPayload,
): Promise<SchoolRoom> {
  const response = await api.put<SchoolRoom>(
    `/organizations/${organizationId}/school/rooms/${roomId}`,
    data,
  );
  return response.data;
}

export async function getSchoolCourses(
  organizationId: string,
): Promise<SchoolCourse[]> {
  const response = await api.get<SchoolCourse[]>(
    `/organizations/${organizationId}/school/courses`,
  );
  return response.data;
}

export async function createSchoolCourse(
  organizationId: string,
  data: SchoolCoursePayload,
): Promise<SchoolCourse> {
  const response = await api.post<SchoolCourse>(
    `/organizations/${organizationId}/school/courses`,
    data,
  );
  return response.data;
}

export async function enrollSchoolStudent(
  organizationId: string,
  courseId: string,
  studentId: string,
): Promise<SchoolCourseEnrollment> {
  const response = await api.post<SchoolCourseEnrollment>(
    `/organizations/${organizationId}/school/courses/${courseId}/students`,
    { student_id: studentId },
  );
  return response.data;
}

export async function inviteSchoolStudentByDirectMessage(
  organizationId: string,
  email: string,
  unitId: string | null,
): Promise<SchoolStudentDirectInvite> {
  const response = await api.post<SchoolStudentDirectInvite>(
    `/organizations/${organizationId}/school/invitations/direct-message`,
    { email, unit_id: unitId },
  );
  return response.data;
}

export async function createSchoolAssignment(
  organizationId: string,
  courseId: string,
  data: {
    title: string;
    instructions: string;
    due_at: string;
    allowed_file_types: string[];
    max_file_size_bytes: number;
  },
): Promise<SchoolAssignment> {
  const response = await api.post<SchoolAssignment>(
    `/organizations/${organizationId}/school/courses/${courseId}/assignments`,
    data,
  );
  return response.data;
}

export async function getSchoolAssignments(
  organizationId: string,
  courseId: string,
): Promise<SchoolAssignment[]> {
  const response = await api.get<SchoolAssignment[]>(
    `/organizations/${organizationId}/school/courses/${courseId}/assignments`,
  );
  return response.data;
}

export async function getMySchoolSubmission(
  organizationId: string,
  assignmentId: string,
): Promise<SchoolSubmission | null> {
  const response = await api.get<SchoolSubmission | null>(
    `/organizations/${organizationId}/school/assignments/${assignmentId}/my-submission`,
  );
  return response.data;
}

export async function submitSchoolAssignment(
  organizationId: string,
  assignmentId: string,
  file: File,
  declaration: StudentAiDeclaration,
): Promise<SchoolSubmission> {
  const form = new FormData();
  form.append("file", file);
  form.append("ai_used", String(declaration.ai_used));
  if (declaration.ai_used) {
    declaration.ai_tools_used.forEach((tool) =>
      form.append("ai_tools_used", tool),
    );
    form.append("ai_usage_note", declaration.ai_usage_note);
  }
  const response = await api.post<SchoolSubmission>(
    `/organizations/${organizationId}/school/assignments/${assignmentId}/submissions`,
    form,
    // The shared client defaults to JSON, which would drop the file.
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return response.data;
}

export async function getSchoolSubmissions(
  organizationId: string,
  assignmentId: string,
): Promise<SchoolSubmissionListItem[]> {
  const response = await api.get<SchoolSubmissionListItem[]>(
    `/organizations/${organizationId}/school/assignments/${assignmentId}/submissions`,
  );
  return response.data;
}

export async function getSchoolIntegrityReports(
  organizationId: string,
  assignmentId: string,
): Promise<SchoolIntegrityReport[]> {
  const response = await api.get<SchoolIntegrityReport[]>(
    `/organizations/${organizationId}/school/assignments/${assignmentId}/integrity-reports`,
  );
  return response.data;
}

export async function updateSchoolIntegrityReportReview(
  organizationId: string,
  reportId: string,
  data: {
    review_status: "reviewed" | "dismissed";
    review_note: string | null;
  },
): Promise<SchoolIntegrityReport> {
  const response = await api.patch<SchoolIntegrityReport>(
    `/organizations/${organizationId}/school/integrity-reports/${reportId}`,
    data,
  );
  return response.data;
}

export async function runSchoolAiWritingCheck(
  organizationId: string,
  reportId: string,
): Promise<SchoolIntegrityReport> {
  const response = await api.post<SchoolIntegrityReport>(
    `/organizations/${organizationId}/school/integrity-reports/${reportId}/ai-writing-check`,
  );
  return response.data;
}

export async function getSchoolAiPolicy(
  organizationId: string,
): Promise<SchoolAiPolicy> {
  const response = await api.get<SchoolAiPolicy>(
    `/organizations/${organizationId}/school/ai-policy`,
  );
  return response.data;
}

export async function updateSchoolAiPolicy(
  organizationId: string,
  data: { approved_tools: string[]; ai_writing_check_enabled: boolean },
): Promise<SchoolAiPolicy> {
  const response = await api.put<SchoolAiPolicy>(
    `/organizations/${organizationId}/school/ai-policy`,
    data,
  );
  return response.data;
}

export async function updateSchoolCourseAiPolicy(
  organizationId: string,
  courseId: string,
  data: { ai_policy: CourseAiPolicy; ai_policy_note: string | null },
): Promise<SchoolCourse> {
  const response = await api.put<SchoolCourse>(
    `/organizations/${organizationId}/school/courses/${courseId}/ai-policy`,
    data,
  );
  return response.data;
}

export async function updateSchoolSubmissionFeedback(
  organizationId: string,
  submissionId: string,
  data: { feedback: string | null; grade: number | null },
): Promise<SchoolSubmission> {
  const response = await api.patch<SchoolSubmission>(
    `/organizations/${organizationId}/school/submissions/${submissionId}/feedback`,
    data,
  );
  return response.data;
}

export async function downloadSchoolSubmissionVersion(
  organizationId: string,
  submissionId: string,
  versionId: string,
): Promise<Blob> {
  const response = await api.get(
    `/organizations/${organizationId}/school/submissions/${submissionId}/versions/${versionId}/file`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function updateSchoolCourse(
  organizationId: string,
  courseId: string,
  data: SchoolCoursePayload,
): Promise<SchoolCourse> {
  const response = await api.put<SchoolCourse>(
    `/organizations/${organizationId}/school/courses/${courseId}`,
    data,
  );
  return response.data;
}

export async function getSchoolSchedules(
  organizationId: string,
): Promise<SchoolSchedule[]> {
  const response = await api.get<SchoolSchedule[]>(
    `/organizations/${organizationId}/school/schedules`,
  );
  return response.data;
}

export async function createSchoolSchedule(
  organizationId: string,
  data: SchoolSchedulePayload,
): Promise<SchoolSchedule> {
  const response = await api.post<SchoolSchedule>(
    `/organizations/${organizationId}/school/schedules`,
    data,
  );
  return response.data;
}

export async function updateSchoolSchedule(
  organizationId: string,
  scheduleId: string,
  data: SchoolSchedulePayload,
): Promise<SchoolSchedule> {
  const response = await api.put<SchoolSchedule>(
    `/organizations/${organizationId}/school/schedules/${scheduleId}`,
    data,
  );
  return response.data;
}

export async function getSchoolEvents(
  organizationId: string,
): Promise<SchoolEvent[]> {
  const response = await api.get<SchoolEvent[]>(
    `/organizations/${organizationId}/school/events`,
  );
  return response.data;
}

export async function createSchoolEvent(
  organizationId: string,
  data: SchoolEventPayload,
): Promise<SchoolEvent> {
  const response = await api.post<SchoolEvent>(
    `/organizations/${organizationId}/school/events`,
    data,
  );
  return response.data;
}

export async function updateSchoolEvent(
  organizationId: string,
  eventId: string,
  data: SchoolEventPayload,
): Promise<SchoolEvent> {
  const response = await api.put<SchoolEvent>(
    `/organizations/${organizationId}/school/events/${eventId}`,
    data,
  );
  return response.data;
}
