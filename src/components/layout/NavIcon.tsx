export type IconName =
  | "activity"
  | "bell"
  | "briefcase"
  | "building"
  | "calendar"
  | "chevron"
  | "dashboard"
  | "log-out"
  | "mail"
  | "menu"
  | "search"
  | "users";

export default function NavIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, string> = {
    activity: "M3 12h4l2-7 4 14 2-7h6",
    bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
    briefcase: "M4 7h16v13H4zM9 7V4h6v3M4 12h16",
    building:
      "M4 21V5l8-3 8 3v16M8 9h1M15 9h1M8 13h1M15 13h1M11 21v-4h2v4",
    calendar: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4",
    chevron: "m9 18 6-6-6-6",
    dashboard:
      "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    "log-out":
      "M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-6",
    mail: "M3 5h18v14H3zM3 7l9 6 9-6",
    menu: "M4 6h16M4 12h16M4 18h16",
    search:
      "M21 21l-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    users:
      "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  };

  return (
    <svg
      aria-hidden="true"
      className="cybrez-nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
