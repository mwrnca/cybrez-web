import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

import { SITE } from "@/config/site";
import "@/styles/site.css";

import { useSiteHead } from "../useSiteHead";
import { SignInLink, StartButton } from "./SiteButtons";

const MENU = [
  { to: "/features", label: "Features" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

/** The top menu and footer around every public page. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  useSiteHead();
  const { key, pathname, hash } = useLocation();
  // Remember where the menu was opened, so any link also closes it.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const menuOpen = openedAt === key;
  const menuButton = useRef<HTMLButtonElement>(null);

  // Start each page at the top, or at the part named after the "#".
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, key]);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenedAt(null);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);

  return (
    <div className="cybrez-site">
      <a className="cybrez-site-skip" href="#content">
        Skip to the content
      </a>

      <header className="cybrez-site-header">
        <div className="cybrez-site-wrap">
          <Link to="/" className="cybrez-site-brand">
            {SITE.name}
          </Link>
          <nav
            id="site-menu"
            aria-label="Main"
            className={`cybrez-site-menu ${menuOpen ? "is-open" : ""}`}
          >
            {MENU.map((item) => (
              <NavLink key={item.to} to={item.to}>
                {item.label}
              </NavLink>
            ))}
            <SignInLink />
          </nav>
          <StartButton />
          <button
            ref={menuButton}
            type="button"
            className="cybrez-site-menu-button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setOpenedAt(menuOpen ? null : key)}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path
                d={menuOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </header>

      <main id="content" tabIndex={-1}>
        {children}
      </main>

      <footer className="cybrez-site-footer">
        <div className="cybrez-site-wrap">
          <div>
            <strong className="cybrez-site-brand">{SITE.name}</strong>
            <p>One login to run your organization.</p>
          </div>
          <nav aria-label="Footer">
            <Link to="/">Home</Link>
            {MENU.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
            <Link to="/privacy">Privacy (draft)</Link>
            <Link to="/terms">Terms (draft)</Link>
          </nav>
          <small>
            © {new Date().getFullYear()} {SITE.name}
          </small>
        </div>
      </footer>
    </div>
  );
}
