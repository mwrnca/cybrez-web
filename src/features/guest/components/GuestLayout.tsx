import type { ReactNode } from "react";

import { formatUserFacingError, getHttpStatus } from "@/utils/errorUtils";

/** One narrow column, made for a phone. No menu, because guests have no account. */
export default function GuestLayout({
  title,
  subtitle,
  loading,
  error,
  children,
}: {
  title?: string;
  subtitle?: ReactNode;
  loading?: boolean;
  error?: unknown;
  children?: ReactNode;
}) {
  return (
    <main className="cybrez-guest">
      {loading ? (
        <div className="cybrez-page-state">
          <div className="cybrez-loading-indicator" />
          <p>Loading...</p>
        </div>
      ) : error ? (
        <div className="cybrez-page-state cybrez-page-state-error" role="alert">
          <h1>
            {getHttpStatus(error) === 404
              ? "This link does not work any more"
              : "This page cannot be opened"}
          </h1>
          <p>
            {getHttpStatus(error) === 404
              ? "Scan the code again, or ask someone who works here for a new link."
              : formatUserFacingError(error)}
          </p>
        </div>
      ) : (
        <>
          <header>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </header>
          {children}
        </>
      )}
      <footer>Made with CYBREZ</footer>
    </main>
  );
}
