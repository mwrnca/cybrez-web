import { NavLink, useNavigate } from "react-router-dom";

import { MODULES } from "@/constants/modules";
import { useOrganization } from "@/hooks/useOrganization";
import { useAuth } from "@/contexts/useAuth";
import { ROUTES } from "@/routes/routes";
import { useMyUnits } from "@/features/organizations/hooks/useOrganizationUnits";
import { usePermissions } from "@/permissions/usePermissions";
import { useUiStore } from "@/store/uiStore";

import NavIcon, { type IconName } from "./NavIcon";

function NavItem({
  to,
  label,
  icon,
  nested = false,
}: {
  to: string;
  label: string;
  icon: IconName;
  nested?: boolean;
}) {
  return (
    <NavLink
      to={to}
      aria-label={label}
      data-tooltip={label}
      className={({ isActive }) =>
        `cybrez-nav-item ${nested ? "cybrez-nav-item-nested" : ""} ${
          isActive ? "active" : ""
        }`
      }
    >
      <NavIcon name={icon} />
      <span className="cybrez-nav-label">{label}</span>
    </NavLink>
  );
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { organization } = useOrganization();
  const { hasRole } = usePermissions();
  const module = MODULES[organization?.organization_type ?? "general"];
  const navigate = useNavigate();
  // Students are not staff: no departments or requests for them.
  const isStaff = hasRole("viewer");
  const { isLeader, access } = useMyUnits(
    organization?.public_id ?? "",
    isStaff
  );
  const inUnit = !!access?.units.length;

  const sidebarCollapsed = useUiStore(
    (state) => state.sidebarCollapsed
  );

  const setSidebarCollapsed = useUiStore(
    (state) => state.setSidebarCollapsed
  );

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const organizationItems: { to: string; label: string; icon: IconName }[] =
    organization
    ? [
      ...(module
        ? [
            {
              to: `/organizations/${organization.public_id}/${module.path}`,
              label: module.label,
              icon: "building" as const,
            },
          ]
        : []),
      ...(isStaff
        ? [
            ...(isLeader || inUnit
              ? [
                  {
                    to: `/organizations/${organization.public_id}/my-department`,
                    label: "My department",
                    icon: "dashboard" as const,
                  },
                ]
              : []),
            {
              to: `/organizations/${organization.public_id}/requests`,
              label: "Requests",
              icon: "mail" as const,
            },
            {
              to: `/organizations/${organization.public_id}/units`,
              label: "Departments",
              icon: "building" as const,
            },
          ]
        : []),
        {
          to: `/organizations/${organization.public_id}/announcements`,
          label: "Announcements",
          icon: "bell",
        },
        ...(isStaff
          ? [
              {
                to: `/organizations/${organization.public_id}/projects`,
                label: "Projects",
                icon: "briefcase" as const,
              },
              {
                to: `/organizations/${organization.public_id}/members`,
                label: "Members",
                icon: "users" as const,
              },
              {
                to: `/organizations/${organization.public_id}/invitations`,
                label: "Invitations",
                icon: "mail" as const,
              },
              {
                to: `/organizations/${organization.public_id}/activity-log`,
                label: "Activity Log",
                icon: "activity" as const,
              },
            ]
          : []),
        ...(hasRole("admin")
          ? [
              {
                to: `/organizations/${organization.public_id}/audit-log`,
                label: "Audit log",
                icon: "activity" as const,
              },
            ]
          : []),
      ]
    : [];

  return (
    <aside
      id="main-menu"
      className={`cybrez-sidebar ${
        sidebarCollapsed ? "is-collapsed" : ""
      }`}
      data-collapsed={sidebarCollapsed}
    >
      <div className="cybrez-sidebar-brand">
        <NavLink to={ROUTES.DASHBOARD}>
          <span className="cybrez-brand-full">CYBREZ</span>
          <span className="cybrez-brand-mark">C</span>
        </NavLink>

        <button
          type="button"
          className="cybrez-sidebar-toggle"
          aria-label={
            sidebarCollapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          aria-pressed={sidebarCollapsed}
          onClick={() =>
            setSidebarCollapsed(!sidebarCollapsed)
          }
        >
          <NavIcon name="chevron" />
        </button>
      </div>

      <nav className="cybrez-sidebar-nav">
        <NavItem
          to={ROUTES.DASHBOARD}
          label="Dashboard"
          icon="dashboard"
        />

        <NavItem to="/calendar" label="Calendar" icon="calendar" />

        <NavItem
          to={ROUTES.SEARCH}
          label="Search"
          icon="search"
        />

        <NavItem
          to={ROUTES.DIRECTORY}
          label="Directory"
          icon="users"
        />

        <NavItem to="/services" label="My services" icon="briefcase" />
        <NavItem to="/messages" label="Messages" icon="mail" />
        <NavItem to="/personas" label="Public identity" icon="users" />

        <NavItem
          to={ROUTES.ORGANIZATIONS}
          label="Organizations"
          icon="building"
        />

        {organization && (
          <>
            <div className="cybrez-sidebar-section">
              <span>Organization</span>
              <strong>{organization.name}</strong>
            </div>

            {organizationItems.map((item) => (
              <NavItem
                key={item.to}
                to={item.to}
                label={item.label}
                icon={item.icon}
                nested
              />
            ))}
          </>
        )}

        <NavItem
          to="/notifications"
          label="Notifications"
          icon="bell"
        />
      </nav>

      <div className="cybrez-sidebar-footer">
        <div className="cybrez-user">
          <NavLink
            to={ROUTES.PROFILE}
            className="cybrez-user-name"
          >
            {user?.full_name ?? "User"}
          </NavLink>

          <div className="cybrez-user-email">
            {user?.email ?? ""}
          </div>
        </div>

        <button
          type="button"
          className="cybrez-logout-button"
          onClick={handleLogout}
        >
          <NavIcon name="log-out" />
          <span className="cybrez-logout-label">
            Logout
          </span>
        </button>
      </div>
    </aside>
  );
}