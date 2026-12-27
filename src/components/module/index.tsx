import { useId, type ReactElement, type ReactNode } from "react";
import { cloneElement } from "react";

/** A label with its input, select or textarea. */
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactElement<{ id?: string }>;
}) {
  const id = useId();
  return (
    <div className="cybrez-field">
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, { id })}
    </div>
  );
}

export function ErrorNote({ message }: { message: string | null | undefined }) {
  return message ? (
    <p className="cybrez-service-error" role="alert">
      {message}
    </p>
  ) : null;
}

export function ModuleHeader({
  badge,
  title,
  children,
  action,
}: {
  badge: string;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="cybrez-page-header">
      <div>
        <span className="cybrez-badge">{badge}</span>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {action}
    </header>
  );
}

export function Tabs<Key extends string>({
  label,
  tabs,
  active,
  onChange,
}: {
  label: string;
  tabs: { key: Key; label: string }[];
  active: Key;
  onChange: (key: Key) => void;
}) {
  return (
    <nav aria-label={label} className="cybrez-module-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          aria-current={tab.key === active ? "page" : undefined}
          className={`cybrez-button ${
            tab.key === active
              ? "cybrez-button-primary"
              : "cybrez-button-secondary"
          }`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

export function StatusPill({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "info" | "warning" | "success" | "danger";
  children: ReactNode;
}) {
  return <span className={`cybrez-pill is-${tone}`}>{children}</span>;
}
