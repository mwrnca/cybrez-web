import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import { ErrorNote, Field, ModuleHeader } from "@/components/module";
import { useOrganizations } from "@/features/organizations/hooks";
import {
  deleteEvent,
  getCalendar,
  getEvent,
  saveEvent,
  type CalendarItem,
  type EventInput,
  type OrganizationEvent,
} from "@/features/shared-core/api";
import { useAction } from "@/hooks/useAction";
import { useOrganization } from "@/hooks/useOrganization";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";
import {
  dayKey,
  formatDay,
  fromLocalInput,
  monthDays,
  toLocalInput,
} from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";

const KINDS: Record<CalendarItem["kind"], string> = {
  task: "Task",
  deadline: "Deadline",
  event: "Event",
  class: "Class",
  delivery: "Delivery",
};

function itemDay(item: CalendarItem): string {
  return item.local_date ?? dayKey(item.starts_at!);
}

function itemTime(item: CalendarItem): string {
  if (item.local_start) return item.local_start.slice(0, 5);
  return item.starts_at ? dayjs(item.starts_at).format("HH:mm") : "";
}

function EventForm({
  organizationId,
  day,
  event,
  onClose,
}: {
  organizationId: string;
  day: string;
  event: OrganizationEvent | null;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(event?.title ?? "");
  const [place, setPlace] = useState(event?.place ?? "");
  const [description, setDescription] = useState(event?.description ?? "");
  const [startsAt, setStartsAt] = useState(
    event ? toLocalInput(event.starts_at) : `${day}T09:00`,
  );
  const [endsAt, setEndsAt] = useState(toLocalInput(event?.ends_at));
  const save = useAction(
    (data: EventInput) =>
      saveEvent(organizationId, event?.public_id ?? null, data),
    ["calendar", "organization-numbers"],
    "Check the event details. The end must be after the start.",
  );
  const remove = useAction(
    () => deleteEvent(organizationId, event!.public_id),
    ["calendar", "organization-numbers"],
    "Unable to delete this event.",
  );

  return (
    <form
      className="cybrez-card cybrez-module-panel cybrez-module-form"
      onSubmit={(formEvent) => {
        formEvent.preventDefault();
        save.mutate(
          {
            title,
            place: place || null,
            description: description || null,
            starts_at: fromLocalInput(startsAt),
            ends_at: endsAt ? fromLocalInput(endsAt) : null,
          },
          { onSuccess: onClose },
        );
      }}
    >
      <h2>{event ? "Change event" : "Add event"}</h2>
      <Field label="Title">
        <input
          className="cybrez-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={160}
          required
        />
      </Field>
      <Field label="Starts">
        <input
          className="cybrez-input"
          type="datetime-local"
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          required
        />
      </Field>
      <Field label="Ends (optional)">
        <input
          className="cybrez-input"
          type="datetime-local"
          value={endsAt}
          onChange={(e) => setEndsAt(e.target.value)}
        />
      </Field>
      <Field label="Place (optional)">
        <input
          className="cybrez-input"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          maxLength={255}
        />
      </Field>
      <Field label="Details (optional)">
        <textarea
          className="cybrez-input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={2000}
          rows={2}
        />
      </Field>
      <ErrorNote message={save.message ?? remove.message} />
      <div className="cybrez-module-actions">
        <button
          className="cybrez-button cybrez-button-primary"
          disabled={save.isPending}
        >
          {save.isPending ? "Saving..." : "Save event"}
        </button>
        <button
          type="button"
          className="cybrez-button cybrez-button-secondary"
          onClick={onClose}
        >
          Close
        </button>
        {event && (
          <button
            type="button"
            className="cybrez-button cybrez-button-danger"
            disabled={remove.isPending}
            onClick={() => {
              if (window.confirm("Delete this event?")) {
                remove.mutate(undefined, { onSuccess: onClose });
              }
            }}
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}

/** Only shows when the user may add events in the chosen organization. */
function AddEventButton({
  organizationId,
  onClick,
}: {
  organizationId: string;
  onClick: () => void;
}) {
  const { can, organization } = useOrganizationPage(organizationId);
  if (!can("manager")) return null;
  return (
    <button
      type="button"
      className="cybrez-button cybrez-button-primary"
      onClick={onClick}
    >
      Add event to {organization?.name}
    </button>
  );
}

export default function CalendarPage() {
  const today = dayKey(new Date());
  const { organization } = useOrganization();
  const { data: organizations = [] } = useOrganizations();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selectedDay, setSelectedDay] = useState(today);
  const [form, setForm] = useState<{
    organizationId: string;
    event: OrganizationEvent | null;
  } | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  const days = monthDays(month);
  const calendar = useQuery({
    queryKey: ["calendar", days[0], days.at(-1)],
    queryFn: () => getCalendar(days[0], days.at(-1)!),
  });

  const byDay = new Map<string, CalendarItem[]>();
  for (const item of calendar.data ?? []) {
    const key = itemDay(item);
    byDay.set(key, [...(byDay.get(key) ?? []), item]);
  }
  for (const items of byDay.values()) {
    items.sort((a, b) => itemTime(a).localeCompare(itemTime(b)));
  }

  const activeId =
    organizations.find((item) => item.public_id === organization?.public_id)
      ?.public_id ?? organizations[0]?.public_id;
  const selectedItems = byDay.get(selectedDay) ?? [];

  function changeMonth(amount: number) {
    const next = dayjs(`${month}-01`).add(amount, "month").format("YYYY-MM");
    setMonth(next);
    setSelectedDay(next === today.slice(0, 7) ? today : `${next}-01`);
  }

  async function openEvent(item: CalendarItem) {
    setOpenError(null);
    try {
      const event = await getEvent(item.organization_id, item.public_id);
      setForm({ organizationId: item.organization_id, event });
    } catch (error) {
      setOpenError(formatUserFacingError(error, "Unable to open this event."));
    }
  }

  return (
    <div className="cybrez-page cybrez-module">
      <ModuleHeader badge="Calendar" title="My calendar">
        Your tasks, deadlines, events and classes in all your organizations.
      </ModuleHeader>

      <div className="cybrez-calendar-bar">
        <button
          type="button"
          className="cybrez-button cybrez-button-secondary"
          aria-label="Previous month"
          onClick={() => changeMonth(-1)}
        >
          ‹
        </button>
        <h2 aria-live="polite">{dayjs(`${month}-01`).format("MMMM YYYY")}</h2>
        <button
          type="button"
          className="cybrez-button cybrez-button-secondary"
          aria-label="Next month"
          onClick={() => changeMonth(1)}
        >
          ›
        </button>
        {month !== today.slice(0, 7) && (
          <button
            type="button"
            className="cybrez-button cybrez-button-ghost"
            onClick={() => {
              setMonth(today.slice(0, 7));
              setSelectedDay(today);
            }}
          >
            Today
          </button>
        )}
        {calendar.isFetching && <span role="status">Loading...</span>}
      </div>

      <ErrorNote
        message={
          calendar.error
            ? formatUserFacingError(calendar.error, "Unable to load the calendar.")
            : openError
        }
      />

      <div className="cybrez-calendar-grid">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name) => (
          <span key={name} className="cybrez-calendar-weekday">
            {name}
          </span>
        ))}
        {days.map((day) => {
          const items = byDay.get(day) ?? [];
          return (
            <button
              key={day}
              type="button"
              className={[
                "cybrez-calendar-day",
                day.startsWith(month) ? "" : "is-outside",
                day === today ? "is-today" : "",
                day === selectedDay ? "is-selected" : "",
              ].join(" ")}
              aria-pressed={day === selectedDay}
              aria-label={`${formatDay(day)}, ${items.length} items`}
              onClick={() => {
                setSelectedDay(day);
                setForm(null);
              }}
            >
              <strong>{Number(day.slice(8))}</strong>
              {items.slice(0, 3).map((item) => (
                <span
                  key={item.public_id}
                  className={`cybrez-calendar-chip is-${item.kind}`}
                >
                  {itemTime(item)} {item.title}
                </span>
              ))}
              {items.length > 3 && (
                <span className="cybrez-calendar-more">
                  +{items.length - 3} more
                </span>
              )}
              {items.length > 0 && (
                <span className="cybrez-calendar-dots" aria-hidden="true">
                  {items.slice(0, 4).map((item) => (
                    <i key={item.public_id} className={`is-${item.kind}`} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <section className="cybrez-card cybrez-module-panel">
        <h2>{formatDay(selectedDay)}</h2>
        {selectedItems.length === 0 ? (
          <p className="cybrez-muted">Nothing planned on this day.</p>
        ) : (
          <ul className="cybrez-module-list">
            {selectedItems.map((item) => (
              <li key={`${item.kind}-${item.public_id}`}>
                <div>
                  <strong>
                    {itemTime(item)} {item.title}
                  </strong>
                  <span className="cybrez-muted">
                    {[KINDS[item.kind], item.detail, item.organization_name]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
                {item.can_edit ? (
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-secondary"
                    onClick={() => openEvent(item)}
                  >
                    Edit
                  </button>
                ) : (
                  item.url !== "/calendar" && (
                    <Link
                      className="cybrez-button cybrez-button-secondary"
                      to={item.url}
                    >
                      Open
                    </Link>
                  )
                )}
              </li>
            ))}
          </ul>
        )}
        {activeId && !form && (
          <AddEventButton
            organizationId={activeId}
            onClick={() => setForm({ organizationId: activeId, event: null })}
          />
        )}
      </section>

      {form && (
        <EventForm
          key={form.event?.public_id ?? selectedDay}
          organizationId={form.organizationId}
          event={form.event}
          day={selectedDay}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}
