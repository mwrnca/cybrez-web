import { NavLink } from "react-router-dom";

import { MODULES } from "@/constants/modules";
import { useOrganization } from "@/hooks/useOrganization";
import { ROUTES } from "@/routes/routes";

import NavIcon, { type IconName } from "./NavIcon";

/** The main pages, within reach of a thumb. Only shown on phones. */
export default function BottomNav({
  menuOpen,
  onToggleMenu,
}: {
  menuOpen: boolean;
  onToggleMenu: () => void;
}) {
  const { organization } = useOrganization();
  const module = MODULES[organization?.organization_type ?? "general"];
  const items: { to: string; label: string; icon: IconName }[] = [
    { to: ROUTES.DASHBOARD, label: "Home", icon: "dashboard" },
    { to: "/calendar", label: "Calendar", icon: "calendar" },
    organization && module
      ? {
          to: `/organizations/${organization.public_id}/${module.path}`,
          label: module.label,
          icon: "building",
        }
      : { to: ROUTES.ORGANIZATIONS, label: "Organizations", icon: "building" },
    { to: "/messages", label: "Messages", icon: "mail" },
  ];
  return (
    <nav className="cybrez-bottom-nav" aria-label="Main pages">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => (isActive && !menuOpen ? "is-active" : "")}
        >
          <NavIcon name={item.icon} />
          <span>{item.label}</span>
        </NavLink>
      ))}
      <button
        type="button"
        className={menuOpen ? "is-active" : ""}
        aria-expanded={menuOpen}
        aria-controls="main-menu"
        onClick={onToggleMenu}
      >
        <NavIcon name="menu" />
        <span>{menuOpen ? "Close" : "More"}</span>
      </button>
    </nav>
  );
}
