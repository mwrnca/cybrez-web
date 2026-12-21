import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";

import { useAuth } from "@/contexts/useAuth";
import { isNetworkError } from "@/utils/errorUtils";

function getRegistrationErrorMessage(error: unknown): string {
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
  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    const hasShortPasswordError = detail.some((item) => {
      if (typeof item !== "object" || item === null || !("loc" in item)) {
        return false;
      }

      return (
        Array.isArray(item.loc) &&
        item.loc.includes("password") &&
        "type" in item &&
        item.type === "string_too_short"
      );
    });

    if (hasShortPasswordError) {
      return "Password must be at least 8 characters long.";
    }

    return "Please check the information you entered.";
  }

  return "Registration failed. Please try again.";
}

export default function RegisterPage() {
  const { register, authenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (authenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await register({
        full_name: fullName,
        email,
        password,
      });
    } catch (err) {
      setError(getRegistrationErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="cybrez-app-shell"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        padding: "var(--space-4)",
      }}
    >
      <div
        className="cybrez-card"
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "var(--space-8)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "var(--space-6)" }}>
          <span className="cybrez-badge" style={{ marginBottom: "var(--space-2)" }}>
            Get started
          </span>
          <h1 style={{ fontSize: "var(--font-size-2xl)", marginTop: "var(--space-2)" }}>
            Create <span className="cybrez-gold">Account</span>
          </h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "var(--font-size-sm)", marginTop: "var(--space-1)" }}>
            Join CYBREZ and manage your workspaces.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "var(--space-4)" }}>
          {error && (
            <div
              style={{
                padding: "var(--space-3)",
                background: "var(--color-danger-soft)",
                color: "var(--color-danger)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                borderRadius: "var(--radius-md)",
                fontSize: "var(--font-size-sm)",
              }}
            >
              {error}
            </div>
          )}

          <div className="cybrez-form-field">
            <span style={{ fontSize: "var(--font-size-xs)", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-subtle)" }}>
              Full Name
            </span>
            <input
              type="text"
              className="cybrez-input"
              placeholder="Alex Smith"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="cybrez-form-field">
            <span style={{ fontSize: "var(--font-size-xs)", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-subtle)" }}>
              Email Address
            </span>
            <input
              type="email"
              className="cybrez-input"
              placeholder="alex@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="cybrez-form-field">
            <span style={{ fontSize: "var(--font-size-xs)", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-subtle)" }}>
              Password
            </span>
            <input
              type="password"
              className="cybrez-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <small style={{ color: "var(--color-text-muted)" }}>
              Use at least 8 characters.
            </small>
          </div>

          <button
            type="submit"
            className="cybrez-button cybrez-button-primary"
            disabled={loading}
            style={{ width: "100%", marginTop: "var(--space-2)" }}
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p style={{ textAlign: "center", fontSize: "var(--font-size-sm)", color: "var(--color-text-muted)", marginTop: "var(--space-2)" }}>
            Already have an account?{" "}
            <Link
              to={
                searchParams.get("redirect")
                  ? `/login?redirect=${encodeURIComponent(searchParams.get("redirect")!)}`
                  : "/login"
              }
              style={{ color: "var(--color-primary)", textDecoration: "none", fontWeight: 600 }}
            >
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}