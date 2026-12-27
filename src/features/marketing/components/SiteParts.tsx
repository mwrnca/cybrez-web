import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import type { Screenshot } from "../content";
import { StartButton } from "./SiteButtons";

export function Screen({
  screen,
  first = false,
}: {
  screen: Screenshot;
  /** The picture at the top of the page should load straight away. */
  first?: boolean;
}) {
  const isPhone = screen.height > screen.width;
  return (
    <img
      className={`cybrez-site-screen ${isPhone ? "is-phone" : ""}`}
      src={screen.src}
      width={screen.width}
      height={screen.height}
      alt={screen.alt}
      loading={first ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

export function ComingSoon({ children }: { children: ReactNode }) {
  return (
    <p className="cybrez-site-soon">
      <span className="cybrez-badge">Coming soon</span> {children}
    </p>
  );
}

/** The title at the top of every page except the home page. */
export function PageIntro({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="cybrez-site-intro cybrez-site-wrap">
      <h1>{title}</h1>
      {children && <p className="cybrez-site-lead">{children}</p>}
    </div>
  );
}

export function ClosingCall() {
  return (
    <section className="cybrez-site-closing">
      <div className="cybrez-site-wrap">
        <h2>Bring your organization into one place</h2>
        <p>Create your organization, look around, then invite your people.</p>
        <div className="cybrez-site-actions">
          <StartButton />
          <Link to="/contact" className="cybrez-button cybrez-button-secondary">
            Ask us a question
          </Link>
        </div>
      </div>
    </section>
  );
}

export function DraftNotice() {
  return (
    <p className="cybrez-site-draft" role="note">
      <strong>
        Draft, not legal advice, to be reviewed by a lawyer before launch.
      </strong>{" "}
      This page is a starting point and will change.
    </p>
  );
}
