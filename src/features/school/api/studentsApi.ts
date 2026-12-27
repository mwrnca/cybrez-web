import api from "@/lib/axios";

export type StudentStatus =
  | "active"
  | "deferred"
  | "suspended"
  | "withdrawn"
  | "graduated";

export interface Programme {
  public_id: string;
  name: string;
  years: number;
  unit_id: string | null;
  unit_name: string | null;
  student_count: number;
  can_manage: boolean;
}

export interface ProgrammeInput {
  name: string;
  years: number;
  unit_id: string | null;
}

export interface ProgrammeCourse {
  course_id: string;
  code: string | null;
  name: string;
  lecturer_name: string;
  year: number;
  semester: number;
  is_required: boolean;
}

export interface TermInput {
  name: string;
  number: number | null;
  starts_on: string;
  ends_on: string;
  registration_opens_on: string | null;
  registration_closes_on: string | null;
}

export interface Term {
  public_id: string;
  name: string;
  number: number | null;
  starts_on: string | null;
  ends_on: string | null;
  registration_opens_on: string | null;
  registration_closes_on: string | null;
  is_current: boolean;
  registration_open: boolean;
}

export interface Student {
  user_id: string;
  full_name: string;
  email: string;
  admission_number: string | null;
  unit_id: string | null;
  unit_name: string | null;
  programme_id: string | null;
  programme_name: string | null;
  year: number | null;
  intake: string | null;
  status: StudentStatus;
  is_complete: boolean;
  can_edit: boolean;
}

export interface StudentCourse {
  course_id: string;
  code: string | null;
  name: string;
  lecturer_name: string;
  term_name: string | null;
}

export interface StudentDetail extends Student {
  history: {
    from_status: StudentStatus;
    to_status: StudentStatus;
    reason: string;
    actor_name: string;
    created_at: string;
  }[];
  courses: StudentCourse[];
}

export interface StudentUpdate {
  admission_number: string | null;
  unit_id: string;
  programme_id: string | null;
  year: number | null;
  intake: string | null;
}

export interface CoursePerson {
  user_id: string;
  full_name: string;
  admission_number: string | null;
}

export interface Registration {
  public_id: string;
  student_id: string;
  student_name: string;
  admission_number: string | null;
  programme_name: string | null;
  year: number | null;
  term_name: string;
  status: "submitted" | "returned" | "approved";
  note: string | null;
  decided_by_name: string | null;
  decided_at: string | null;
  courses: StudentCourse[];
  can_decide: boolean;
}

export interface RegistrationOptions {
  can_register: boolean;
  problem: string | null;
  term: Term | null;
  offered: (ProgrammeCourse & { already_taken: boolean })[];
  registration: Registration | null;
}

interface HomeAssignment {
  assignment_id: string;
  course_id: string;
  course_name: string;
  title: string;
  due_at: string;
}

export interface StudentHomeData {
  student: Student;
  term: Term | null;
  courses: StudentCourse[];
  classes_today: {
    course_name: string;
    room_name: string;
    start_time: string;
    end_time: string;
  }[];
  due: HomeAssignment[];
  feedback: (HomeAssignment & {
    grade: string | null;
    feedback: string | null;
  })[];
}

/** Everything about students, for one school. */
export function studentsApi(organizationId: string) {
  const school = `/organizations/${organizationId}/school`;
  const get = async <T>(path: string, params?: object) =>
    (await api.get<T>(school + path, { params })).data;
  const post = async <T>(path: string, data?: object) =>
    (await api.post<T>(school + path, data)).data;
  return {
    home: () => get<StudentHomeData>("/student-home"),

    programmes: () => get<Programme[]>("/programmes"),
    saveProgramme: async (id: string | null, data: ProgrammeInput) =>
      id
        ? (await api.put<Programme>(`${school}/programmes/${id}`, data)).data
        : post<Programme>("/programmes", data),
    deleteProgramme: async (id: string) => {
      await api.delete(`${school}/programmes/${id}`);
    },
    programmeCourses: (id: string) =>
      get<ProgrammeCourse[]>(`/programmes/${id}/courses`),
    saveProgrammeCourse: async (
      id: string,
      courseId: string,
      data: { year: number; semester: number; is_required: boolean },
    ) =>
      (await api.put(`${school}/programmes/${id}/courses/${courseId}`, data))
        .data,
    removeProgrammeCourse: async (id: string, courseId: string) => {
      await api.delete(`${school}/programmes/${id}/courses/${courseId}`);
    },

    terms: () => get<Term[]>("/terms"),
    saveTerm: async (id: string | null, data: TermInput) =>
      id
        ? (await api.put<Term>(`${school}/terms/${id}`, data)).data
        : post<Term>("/terms", data),

    students: (unitId: string, status: string) =>
      get<Student[]>("/students", {
        unit_id: unitId || undefined,
        student_status: status || undefined,
      }),
    student: (id: string) => get<StudentDetail>(`/students/${id}`),
    saveStudent: async (id: string, data: StudentUpdate) =>
      (await api.patch<StudentDetail>(`${school}/students/${id}`, data)).data,
    changeStatus: (id: string, data: { status: StudentStatus; reason: string }) =>
      post<StudentDetail>(`/students/${id}/status`, data),

    coursePeople: (id: string) =>
      get<CoursePerson[]>(`/courses/${id}/people`),
    addClass: (courseId: string, unitId: string) =>
      post<{ added: number; already_there: number }>(
        `/courses/${courseId}/classes`,
        { unit_id: unitId },
      ),

    registrationOptions: () => get<RegistrationOptions>("/registration"),
    register: (courseIds: string[]) =>
      post<Registration>("/registration", { course_ids: courseIds }),
    registrations: (box: "waiting" | "all") =>
      get<Registration[]>("/registrations", { box }),
    approveRegistration: (id: string) =>
      post<Registration>(`/registrations/${id}/approve`),
    returnRegistration: (id: string, note: string) =>
      post<Registration>(`/registrations/${id}/return`, { note }),
  };
}
