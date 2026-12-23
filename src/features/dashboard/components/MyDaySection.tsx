import { Link } from "react-router-dom";
import { formatUserFacingError } from "@/utils/errorUtils";
import type { MyDayData, MyDayTask } from "../types/myDay";

type Props = {
  isLoading: boolean;
  error: unknown;
  data?: MyDayData;
};

function TaskList({
  title,
  tasks,
  emptyMessage,
}: {
  title: string;
  tasks: MyDayTask[];
  emptyMessage: string;
}) {
  return (
    <section className="cybrez-my-day-card">
      <h3>{title}</h3>
      {tasks.length === 0 ? (
        <p className="cybrez-my-day-empty">{emptyMessage}</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <li key={task.public_id}>
              <Link to={`/tasks/${task.public_id}`}>{task.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function MyDaySection({ isLoading, error, data }: Props) {
  return (
    <section aria-labelledby="my-day-title" className="cybrez-my-day">
      <header className="cybrez-dashboard-card-header">
        <div>
          <h2 id="my-day-title">My Day</h2>
          <p>
            {data
              ? new Date(`${data.today}T00:00:00`).toLocaleDateString()
              : "Your tasks, classes, and notifications for today."}
          </p>
        </div>
      </header>
      {isLoading ? (
        <p role="status">Loading your day…</p>
      ) : error ? (
        <p className="cybrez-my-day-error" role="alert">
          Could not load your day: {formatUserFacingError(error)}
        </p>
      ) : data ? (
        <div className="cybrez-my-day-grid">
          <TaskList
            title={`Overdue tasks (${data.overdue_tasks.length})`}
            tasks={data.overdue_tasks}
            emptyMessage="No overdue tasks."
          />
          <TaskList
            title={`Due today (${data.tasks_due_today.length})`}
            tasks={data.tasks_due_today}
            emptyMessage="No tasks due today."
          />
          <section className="cybrez-my-day-card">
            <h3>Today's classes</h3>
            {data.classes_today.length === 0 ? (
              <p className="cybrez-my-day-empty">No classes today.</p>
            ) : (
              <ul>
                {data.classes_today.map((item) => (
                  <li key={item.public_id}>
                    <strong>{item.start_time.slice(0, 5)} · {item.course_name}</strong>
                    <span>{item.end_time.slice(0, 5)} · {item.room_name}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="cybrez-my-day-card">
            <h3>Unread notifications ({data.unread_notifications.length})</h3>
            {data.unread_notifications.length === 0 ? (
              <p className="cybrez-my-day-empty">You're all caught up.</p>
            ) : (
              <ul>
                {data.unread_notifications.map((item) => (
                  <li key={item.public_id}>
                    <Link to="/notifications">{item.title}</Link>
                    <span>{item.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : (
        <p className="cybrez-my-day-empty">Your day is clear.</p>
      )}
    </section>
  );
}
