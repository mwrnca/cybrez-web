import type { SchoolSchedule } from "../api/schoolApi";
import "../styles/school.css";

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

type Props = {
  schedules: SchoolSchedule[];
  showLecturers: boolean;
  emptyMessage: string;
};

export default function WeeklyTimetable({
  schedules,
  showLecturers,
  emptyMessage,
}: Props) {
  const classesByDay = WEEKDAYS.map((_, weekday) =>
    schedules.filter((schedule) => schedule.weekday === weekday),
  );

  return (
    <section aria-labelledby="weekly-timetable-title">
      <header className="school-timetable-header">
        <div>
          <h2 id="weekly-timetable-title">Weekly timetable</h2>
          <p>Recurring classes, shown in local school time.</p>
        </div>
      </header>
      {schedules.length === 0 ? (
        <p className="school-timetable-empty">{emptyMessage}</p>
      ) : (
        <div className="school-timetable-grid">
          {WEEKDAYS.map((day, weekday) => (
            <section
              aria-label={day}
              className="school-timetable-day"
              key={day}
            >
              <h3>{day}</h3>
              {classesByDay[weekday].length === 0 ? (
                <p className="school-timetable-no-classes">No classes</p>
              ) : (
                <ul>
                  {classesByDay[weekday].map((schedule) => (
                    <li
                      className="school-timetable-class"
                      key={schedule.public_id}
                    >
                      <time>
                        {schedule.start_time.slice(0, 5)}–{schedule.end_time.slice(0, 5)}
                      </time>
                      <strong>{schedule.course_name}</strong>
                      <span>{schedule.room_name}</span>
                      {showLecturers && (
                        <span>{schedule.lecturer_name}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
