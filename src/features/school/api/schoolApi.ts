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

export interface SchoolRoomPayload {
  name: string;
}

export interface SchoolCoursePayload {
  name: string;
  lecturer_id: string;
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
