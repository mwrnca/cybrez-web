import { Routes, Route, Navigate } from "react-router-dom";

import AppShell from "@/components/AppShell";
import { useAuth } from "@/contexts/useAuth";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";

import OrganizationsPage from "@/features/organizations/pages/OrganizationsPage";
import OrganizationPage from "@/features/organizations/pages/OrganizationPage";
import OrganizationUnitsPage from "@/features/organizations/pages/OrganizationUnitsPage";
import DepartmentPage from "@/features/organizations/pages/DepartmentPage";
import MyDepartmentPage from "@/features/organizations/pages/MyDepartmentPage";
import RequestsPage from "@/features/requests/pages/RequestsPage";
import SchoolPage from "@/features/school/pages/SchoolPage";

import { LoginPage, RegisterPage } from "@/features/auth/pages";
import DashboardPage from "@/features/dashboard/pages/DashboardPage";

import DirectoryPage from "@/features/directory/pages/DirectoryPage";
import ServiceDetailPage from "@/features/directory/pages/ServiceDetailPage";
import DirectoryOrganizationPage from "@/features/directory/pages/DirectoryOrganizationPage";
import SearchPage from "@/features/search/pages/SearchPage";
import ProfilePage from "@/features/profile/pages/ProfilePage";

import ProjectsPage from "@/features/projects/pages/ProjectsPage";
import ProjectPage from "@/features/projects/pages/ProjectPage";

import TasksPage from "@/features/tasks/pages/TasksPage";
import TaskPage from "@/features/tasks/pages/TaskPage";

import InvitationsPage from "@/features/invitations/pages/InvitationsPage";
import AcceptInvitationPage from "@/features/invitations/pages/AcceptInvitationPage";

import MembershipsPage from "@/features/memberships/pages/MembershipsPage";

import ActivityLogPage from "@/features/activity-log/pages/ActivityLogPage";
import { CommentsPage, CommentPage } from "@/features/comments/pages";
import NotificationsPage from "@/features/notifications/pages";
import NotificationPreferencesPage from "@/features/notifications/pages/NotificationPreferencesPage";
import HotelPage from "@/features/hotel/pages/HotelPage";
import HotelCodePage from "@/features/hotel/pages/HotelCodePage";
import KitchenPage from "@/features/restaurant/pages/KitchenPage";
import RestaurantPage from "@/features/restaurant/pages/RestaurantPage";
import TableCodesPage from "@/features/restaurant/pages/TableCodesPage";
import LogisticsPage from "@/features/logistics/pages/LogisticsPage";
import CalendarPage from "@/features/calendar/pages/CalendarPage";
import AnnouncementsPage from "@/features/announcements/pages/AnnouncementsPage";
import AuditLogPage from "@/features/audit-log/pages/AuditLogPage";
import ImportMembersPage from "@/features/memberships/pages/ImportMembersPage";
import PersonasPage from "@/features/personas/pages/PersonasPage";
import MyServicesPage from "@/features/services/pages/MyServicesPage";
import MessagesPage from "@/features/messages/pages/MessagesPage";

/** Unknown addresses: the dashboard when signed in, else the home page. */
function UnknownPage() {
  const { authenticated, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={authenticated ? "/dashboard" : "/"} replace />;
}

/** Login, register and every page behind the login. */
export default function AppPages() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />

      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppShell>
              <DashboardPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/directory"
        element={
          <ProtectedRoute>
            <AppShell>
              <DirectoryPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/directory/services/:serviceId"
        element={<ProtectedRoute><AppShell><ServiceDetailPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/directory/organizations/:organizationId"
        element={<ProtectedRoute><AppShell><DirectoryOrganizationPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/personas"
        element={<ProtectedRoute><AppShell><PersonasPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/services"
        element={<ProtectedRoute><AppShell><MyServicesPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/messages"
        element={<ProtectedRoute><AppShell><MessagesPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/messages/:conversationId"
        element={<ProtectedRoute><AppShell><MessagesPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/search"
        element={
          <ProtectedRoute>
            <AppShell>
              <SearchPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AppShell>
              <ProfilePage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/organizations"
        element={
          <ProtectedRoute>
            <AppShell>
              <OrganizationsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/organizations/:id"
        element={
          <ProtectedRoute>
            <AppShell>
              <OrganizationPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/organizations/:organizationId/school"
        element={
          <ProtectedRoute>
            <AppShell>
              <SchoolPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/organizations/:organizationId/units"
        element={
          <ProtectedRoute>
            <AppShell>
              <OrganizationUnitsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/organizations/:organizationId/units/:unitId"
        element={<ProtectedRoute><AppShell><DepartmentPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/organizations/:organizationId/my-department"
        element={<ProtectedRoute><AppShell><MyDepartmentPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/organizations/:organizationId/requests"
        element={<ProtectedRoute><AppShell><RequestsPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/projects"
        element={<Navigate to="/organizations" replace />}
      />

      <Route
        path="/tasks"
        element={<Navigate to="/dashboard" replace />}
      />

      <Route
        path="/comments"
        element={<Navigate to="/dashboard" replace />}
      />

      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <AppShell>
              <NotificationsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/notifications/preferences"
        element={
          <ProtectedRoute>
            <AppShell>
              <NotificationPreferencesPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/organizations/:organizationId/projects"
        element={
          <ProtectedRoute>
            <AppShell>
              <ProjectsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/projects/:id"
        element={
          <ProtectedRoute>
            <AppShell>
              <ProjectPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/projects/:projectId/tasks"
        element={
          <ProtectedRoute>
            <AppShell>
              <TasksPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tasks/:taskId"
        element={
          <ProtectedRoute>
            <AppShell>
              <TaskPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/organizations/:organizationId/invitations"
        element={
          <ProtectedRoute>
            <AppShell>
              <InvitationsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/invitations/accept/:token"
        element={<AcceptInvitationPage />}
      />

      <Route
        path="/organizations/:organizationId/members"
        element={
          <ProtectedRoute>
            <AppShell>
              <MembershipsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/organizations/:organizationId/activity-log"
        element={
          <ProtectedRoute>
            <AppShell>
              <ActivityLogPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tasks/:taskId/comments"
        element={
          <ProtectedRoute>
            <AppShell>
              <CommentsPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/comments/:commentId"
        element={
          <ProtectedRoute>
            <AppShell>
              <CommentPage />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/organizations/:organizationId/hotel"
        element={<ProtectedRoute><AppShell><HotelPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/organizations/:organizationId/hotel/code"
        element={<ProtectedRoute><HotelCodePage /></ProtectedRoute>}
      />

      <Route
        path="/organizations/:organizationId/restaurant"
        element={<ProtectedRoute><AppShell><RestaurantPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/organizations/:organizationId/restaurant/codes"
        element={<ProtectedRoute><TableCodesPage /></ProtectedRoute>}
      />

      <Route
        path="/organizations/:organizationId/kitchen"
        element={<ProtectedRoute><KitchenPage /></ProtectedRoute>}
      />

      <Route
        path="/organizations/:organizationId/logistics"
        element={<ProtectedRoute><AppShell><LogisticsPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/calendar"
        element={<ProtectedRoute><AppShell><CalendarPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/organizations/:organizationId/announcements"
        element={<ProtectedRoute><AppShell><AnnouncementsPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/organizations/:organizationId/audit-log"
        element={<ProtectedRoute><AppShell><AuditLogPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="/organizations/:organizationId/members/import"
        element={<ProtectedRoute><AppShell><ImportMembersPage /></AppShell></ProtectedRoute>}
      />

      <Route
        path="*"
        element={<UnknownPage />}
      />
    </Routes>
  );
}