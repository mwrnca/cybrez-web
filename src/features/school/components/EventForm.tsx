import { useEffect, useState } from "react";

import type {
  SchoolEvent,
  SchoolEventPayload,
} from "../api/schoolApi";

type Props = {
  event: SchoolEvent | null;
  saving: boolean;
  onSave: (data: SchoolEventPayload) => void;
  onCancel: () => void;
};

export default function EventForm({
  event,
  saving,
  onSave,
  onCancel,
}: Props) {
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [place, setPlace] = useState("");

  useEffect(() => {
    setTitle(event?.title ?? "");
    setEventDate(event?.event_date ?? "");
    setEventTime(event?.event_time.slice(0, 5) ?? "");
    setPlace(event?.place ?? "");
  }, [event]);

  function handleSubmit(formEvent: React.FormEvent) {
    formEvent.preventDefault();
    onSave({
      title,
      event_date: eventDate,
      event_time: eventTime,
      place,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "grid", gap: "0.75rem", margin: "1rem 0" }}
    >
      <input
        className="cybrez-input"
        aria-label="Event title"
        placeholder="Event title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={160}
        required
      />
      <label>
        Date
        <input
          className="cybrez-input"
          type="date"
          value={eventDate}
          onChange={(event) => setEventDate(event.target.value)}
          required
        />
      </label>
      <label>
        Time
        <input
          className="cybrez-input"
          type="time"
          value={eventTime}
          onChange={(event) => setEventTime(event.target.value)}
          required
        />
      </label>
      <input
        className="cybrez-input"
        aria-label="Place"
        placeholder="Place"
        value={place}
        onChange={(event) => setPlace(event.target.value)}
        maxLength={255}
        required
      />
      <div>
        <button
          className="cybrez-button cybrez-button-primary"
          type="submit"
          disabled={saving}
        >
          {saving ? "Saving..." : event ? "Save event" : "Add event"}
        </button>
        {event && (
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
