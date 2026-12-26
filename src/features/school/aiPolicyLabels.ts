import type { CourseAiPolicy } from "./api/schoolApi";

export const COURSE_AI_POLICY_LABELS: Record<CourseAiPolicy, string> = {
  not_set: "Not set yet. Ask your lecturer before using AI.",
  not_allowed: "AI tools are not allowed.",
  allowed_with_disclosure: "AI tools are allowed if you say how you used them.",
  allowed: "AI tools are allowed.",
};
