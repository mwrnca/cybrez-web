import { Link } from "react-router-dom";

import { useAuth } from "@/contexts/useAuth";

/** "Get started" for visitors, "Go to dashboard" for people signed in. */
export function StartButton() {
  const { authenticated, loading } = useAuth();
  return (
    <Link
      to={authenticated ? "/dashboard" : "/register"}
      className="cybrez-button cybrez-button-primary"
      // Do not show the wrong words for a moment while we check the login.
      style={loading ? { visibility: "hidden" } : undefined}
    >
      {authenticated ? "Go to dashboard" : "Get started"}
    </Link>
  );
}

export function SignInLink() {
  const { authenticated, loading } = useAuth();
  if (authenticated || loading) return null;
  return (
    <Link to="/login" className="cybrez-button cybrez-button-ghost">
      Sign in
    </Link>
  );
}
