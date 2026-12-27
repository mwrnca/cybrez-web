import { useEffect, useState } from "react";

import type {
  SchoolCourse,
  SchoolRoom,
  SchoolSchedule,
  SchoolSchedulePayload,
} from "../api/schoolApi";
import type { Term } from "../api/studentsApi";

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
  courses: SchoolCourse[];
  rooms: SchoolRoom[];
  terms: Term[];
  schedule: SchoolSchedule | null;
  saving: boolean;
  onSave: (data: SchoolSchedulePayload) => void;
  onCancel: () => void;
};

export default function ScheduleForm({
  courses,
  rooms,
  terms,
  schedule,
  saving,
  onSave,
  onCancel,
}: Props) {
  const [courseId, setCourseId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [termId, setTermId] = useState("");
  const [weekday, setWeekday] = useState("0");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  useEffect(() => {
    setCourseId(schedule?.course_id ?? "");
    setRoomId(schedule?.room_id ?? "");
    setTermId(schedule?.term_id ?? "");
    setWeekday(String(schedule?.weekday ?? 0));
    setStartTime(schedule?.start_time.slice(0, 5) ?? "");
    setEndTime(schedule?.end_time.slice(0, 5) ?? "");
  }, [schedule]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    onSave({
      course_id: courseId,
      room_id: roomId,
      term_id: termId || null,
      weekday: Number(weekday),
      start_time: startTime,
      end_time: endTime,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "grid", gap: "0.75rem", margin: "1rem 0" }}
    >
      <select
        className="cybrez-input"
        aria-label="Course"
        value={courseId}
        onChange={(event) => setCourseId(event.target.value)}
        required
      >
        <option value="" disabled>Select a course</option>
        {courses.map((course) => (
          <option key={course.public_id} value={course.public_id}>
            {course.name} — {course.lecturer_name}
          </option>
        ))}
      </select>
      <select
        className="cybrez-input"
        aria-label="Room"
        value={roomId}
        onChange={(event) => setRoomId(event.target.value)}
        required
      >
        <option value="" disabled>Select a room</option>
        {rooms.map((room) => (
          <option key={room.public_id} value={room.public_id}>
            {room.name}
          </option>
        ))}
      </select>
      {terms.length > 0 && (
        <select
          className="cybrez-input"
          aria-label="Semester or term"
          value={termId}
          onChange={(event) => setTermId(event.target.value)}
        >
          <option value="">All year</option>
          {terms
            .filter((term) => term.starts_on)
            .map((term) => (
              <option key={term.public_id} value={term.public_id}>
                {term.name}
              </option>
            ))}
        </select>
      )}
      <select
        className="cybrez-input"
        aria-label="Day of week"
        value={weekday}
        onChange={(event) => setWeekday(event.target.value)}
      >
        {WEEKDAYS.map((day, index) => (
          <option key={day} value={index}>{day}</option>
        ))}
      </select>
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <label>
          Starts
          <input
            className="cybrez-input"
            type="time"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            required
          />
        </label>
        <label>
          Ends
          <input
            className="cybrez-input"
            type="time"
            value={endTime}
            onChange={(event) => setEndTime(event.target.value)}
            required
          />
        </label>
      </div>
      <div>
        <button
          className="cybrez-button cybrez-button-primary"
          type="submit"
          disabled={saving || !courses.length || !rooms.length}
        >
          {saving ? "Saving..." : schedule ? "Save schedule" : "Add schedule"}
        </button>
        {schedule && (
          <button
            className="cybrez-button cybrez-button-secondary"
            type="button"
            onClick={onCancel}
            style={{ marginLeft: "0.5rem" }}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
