import PageState from "@/components/PageState";

import {
  DashboardStats,
  MyDaySection,
  OrganizationSummary,
  TasksByStatusCard,
  ProjectCountsCard,
  TasksPerMonthCard,
} from "../components";

import {
  useDashboardStats,
  useMyDay,
  useTasksByStatus,
  useProjectCounts,
  useTasksPerMonth,
} from "../hooks";

export default function DashboardPage() {
  const stats = useDashboardStats();
  const myDay = useMyDay();

  const tasksByStatus = useTasksByStatus();
  const projectCounts = useProjectCounts();
  const tasksPerMonth = useTasksPerMonth();

  return (
    <PageState
      loading={stats.isLoading}
      error={
        stats.isError
          ? stats.error
          : undefined
      }
      empty={!stats.data}
      loadingMessage="Loading dashboard..."
      emptyMessage="No dashboard data available yet."
    >
      <div className="cybrez-dashboard">
        <header className="cybrez-dashboard-header">
          <div>
            <h1>My Day</h1>

            <p>See your tasks, classes, and notifications for today.</p>
          </div>
        </header>

        <MyDaySection
          isLoading={myDay.isLoading}
          error={myDay.isError ? myDay.error : undefined}
          data={myDay.data}
        />

        <OrganizationSummary />

        <DashboardStats
          stats={stats.data!}
        />

        <div
          className="cybrez-dashboard-grid"
        >
          <TasksByStatusCard
            data={tasksByStatus.data ?? []}
          />

          <ProjectCountsCard
            data={projectCounts.data ?? []}
          />
        </div>

        <TasksPerMonthCard
          data={tasksPerMonth.data ?? []}
        />
      </div>
    </PageState>
  );
}