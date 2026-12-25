import api from "@/lib/axios";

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
  lecturer_id: string;
  lecturer_name: string;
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

export interface SchoolSchedule {
  public_id: string;
  organization_id: string;
  course_id: string;
  course_name: string;
  room_id: string;
  room_name: string;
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
  lecturer_id: string;
}

export interface SchoolSchedulePayload {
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
): Promise<SchoolStudentDirectInvite> {
  const response = await api.post<SchoolStudentDirectInvite>(
    `/organizations/${organizationId}/school/invitations/direct-message`,
    { email },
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
