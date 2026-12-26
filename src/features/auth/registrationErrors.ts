import { isNetworkError } from "../../utils/errorUtils.ts";

export function getRegistrationErrorMessage(error: unknown): string {
  if (isNetworkError(error)) {
    return "Unable to connect to CYBREZ. Check your connection and try again.";
  }

  if (typeof error !== "object" || error === null || !("response" in error)) {
    return "Registration failed. Please try again.";
  }

  const response = error.response;
  if (typeof response !== "object" || response === null || !("data" in response)) {
    return "Registration failed. Please try again.";
  }

  const data = response.data;
  if (typeof data !== "object" || data === null || !("detail" in data)) {
    return "Registration failed. Please try again.";
  }

  const detail = data.detail;
  if (detail === "Email already exists") {
    return "An account with this email already exists. Try signing in.";
  }

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    // Each item looks like { loc: ["body", "email"], type: "value_error" }.
    const fields = new Set(
      detail.flatMap((item) =>
        typeof item === "object" &&
        item !== null &&
        "loc" in item &&
        Array.isArray(item.loc)
          ? [item.loc.at(-1)]
          : [],
      ),
    );

    if (fields.has("email")) {
      return "Enter a valid email address.";
    }
    if (fields.has("password")) {
      return "Password must be at least 8 characters long.";
    }
    if (fields.has("full_name")) {
      return "Enter your name (up to 255 characters).";
    }

    return "Please check the information you entered.";
  }

  return "Registration failed. Please try again.";
}
