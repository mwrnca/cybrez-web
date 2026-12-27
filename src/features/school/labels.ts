import type { StudentStatus } from "./api/studentsApi";

export const STUDENT_STATUSES: Record<
  StudentStatus,
  { label: string; tone: "success" | "warning" | "danger" | "neutral" | "info" }
> = {
  active: { label: "Active", tone: "success" },
  deferred: { label: "Deferred", tone: "warning" },
  suspended: { label: "Suspended", tone: "danger" },
  withdrawn: { label: "Withdrawn", tone: "neutral" },
  graduated: { label: "Graduated", tone: "info" },
};

export const REGISTRATION_STATUSES = {
  submitted: { label: "Waiting for approval", tone: "warning" },
  returned: { label: "Returned", tone: "danger" },
  approved: { label: "Approved", tone: "success" },
} as const;

export const courseLabel = (course: { code: string | null; name: string }) =>
  course.code ? `${course.code} ${course.name}` : course.name;
