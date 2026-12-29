import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import { ErrorNote, StatusPill } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { dayKey, formatDay } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";
import { formatMoney } from "@/utils/money";

import {
  HOTEL_KEYS,
  hotelApi,
  type Booking,
  type BookingStatus,
  type Room,
} from "../api";
import BookingForm from "./BookingForm";
import BookingGuest from "./BookingGuest";

const DAYS = 14;
const LABELS: Record<BookingStatus, string> = {
  booked: "Booked",
  checked_in: "Checked in",
  checked_out: "Checked out",
  cancelled: "Cancelled",
};
const TONES = {
  booked: "info",
  checked_in: "success",
  checked_out: "neutral",
  cancelled: "danger",
} as const;

/** Is the guest in the room during this night? */
function coversNight(booking: Booking, day: string, today: string): boolean {
  if (booking.status === "cancelled" || booking.status === "checked_out") {
    return false;
  }
  const stillHere = booking.status === "checked_in" && day <= today;
  return booking.check_in <= day && (booking.check_out > day || stillHere);
}

export default function BookingsTab({
  organizationId,
  rooms,
  canEdit,
  currency,
  onAddRoom,
}: {
  organizationId: string;
  rooms: Room[];
  canEdit: boolean;
  currency: string;
  /** Only for people who may add rooms. */
  onAddRoom?: () => void;
}) {
  const today = dayKey(new Date());
  const [start, setStart] = useState(today);
  const [guestOf, setGuestOf] = useState<string | null>(null);
  const [form, setForm] = useState<{
    booking: Booking | null;
    roomId?: string;
    day: string;
  } | null>(null);
  const days = Array.from({ length: DAYS }, (_, index) =>
    dayjs(start).add(index, "day").format("YYYY-MM-DD"),
  );
  const bookings = useQuery({
    queryKey: ["hotel-bookings", organizationId, start],
    queryFn: () => hotelApi(organizationId).bookings(days[0], days[DAYS - 1]),
  });
  const act = useAction(
    ({ id, action }: { id: string; action: "check-in" | "check-out" | "cancel" }) =>
      hotelApi(organizationId).bookingAction(id, action),
    HOTEL_KEYS,
    "Unable to change this booking.",
  );
  const all = bookings.data ?? [];

  function open(booking: Booking | null, roomId?: string, day = today) {
    setForm({ booking, roomId, day });
    act.reset();
  }

  return (
    <>
      <div className="cybrez-calendar-bar">
        <button
          type="button"
          className="cybrez-button cybrez-button-secondary"
          aria-label="Earlier days"
          onClick={() =>
            setStart(dayjs(start).subtract(7, "day").format("YYYY-MM-DD"))
          }
        >
          ‹
        </button>
        <h2>
          {dayjs(days[0]).format("D MMM")} – {dayjs(days[DAYS - 1]).format("D MMM")}
        </h2>
        <button
          type="button"
          className="cybrez-button cybrez-button-secondary"
          aria-label="Later days"
          onClick={() => setStart(dayjs(start).add(7, "day").format("YYYY-MM-DD"))}
        >
          ›
        </button>
        {start !== today && (
          <button
            type="button"
            className="cybrez-button cybrez-button-ghost"
            onClick={() => setStart(today)}
          >
            Today
          </button>
        )}
        {canEdit && rooms.length > 0 && (
          <button
            type="button"
            className="cybrez-button cybrez-button-primary"
            onClick={() => open(null)}
          >
            New booking
          </button>
        )}
      </div>

      <ErrorNote
        message={
          act.message ??
          (bookings.error ? formatUserFacingError(bookings.error) : null)
        }
      />

      {form && canEdit && (
        <BookingForm
          key={`${form.booking?.public_id}-${form.roomId}-${form.day}`}
          organizationId={organizationId}
          rooms={rooms}
          booking={form.booking}
          roomId={form.roomId}
          day={form.day}
          onClose={() => setForm(null)}
        />
      )}

      {rooms.length === 0 ? (
        <section className="cybrez-card cybrez-module-panel">
          <h2>This hotel has no rooms yet</h2>
          <p className="cybrez-muted">
            {onAddRoom
              ? "You need a room before you can make a booking."
              : "Ask a manager to add the rooms. Then you can make bookings."}
          </p>
          {onAddRoom && (
            <div className="cybrez-module-actions">
              <button
                type="button"
                className="cybrez-button cybrez-button-primary"
                onClick={onAddRoom}
              >
                Add rooms
              </button>
            </div>
          )}
        </section>
      ) : (
        <div className="cybrez-table-scroll cybrez-card">
          <table className="cybrez-stay-table">
            <caption className="cybrez-visually-hidden">
              Which rooms are booked each night
            </caption>
            <thead>
              <tr>
                <th scope="col">Room</th>
                {days.map((day) => (
                  <th
                    key={day}
                    scope="col"
                    className={day === today ? "is-today" : ""}
                  >
                    {dayjs(day).format("dd D")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => (
                <tr key={room.public_id}>
                  <th scope="row">{room.number}</th>
                  {days.map((day) => {
                    const booking = all.find(
                      (item) =>
                        item.room_public_id === room.public_id &&
                        coversNight(item, day, today),
                    );
                    const label = booking
                      ? `Room ${room.number}, ${formatDay(day)}: ${booking.guest_name}`
                      : `Book room ${room.number} on ${formatDay(day)}`;
                    return (
                      <td key={day}>
                        {booking || canEdit ? (
                          <button
                            type="button"
                            className={booking ? `is-${booking.status}` : ""}
                            aria-label={label}
                            title={label}
                            disabled={!canEdit}
                            onClick={() =>
                              open(booking ?? null, room.public_id, day)
                            }
                          >
                            {booking?.guest_name}
                          </button>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="cybrez-card cybrez-module-panel">
        <h2>Bookings in these days</h2>
        {all.length === 0 ? (
          <p className="cybrez-muted">No bookings in these days.</p>
        ) : (
          <ul className="cybrez-module-list">
            {all.map((booking) => (
              <li key={booking.public_id}>
                <div>
                  <strong>
                    Room {booking.room_number} · {booking.guest_name}
                  </strong>
                  <span className="cybrez-muted">
                    {formatDay(booking.check_in)} → {formatDay(booking.check_out)}
                    {" · "}
                    {booking.guests} {booking.guests === 1 ? "guest" : "guests"}
                    {booking.guest_phone && ` · ${booking.guest_phone}`}
                  </span>
                  {booking.booked_online && (
                    <span className="cybrez-muted">Booked by the guest online</span>
                  )}
                  {booking.bill.due > 0 && (
                    <span>To pay: {formatMoney(booking.bill.due, currency)}</span>
                  )}
                  {booking.notes && (
                    <span className="cybrez-muted">{booking.notes}</span>
                  )}
                </div>
                <div className="cybrez-module-actions">
                  <StatusPill tone={TONES[booking.status]}>
                    {LABELS[booking.status]}
                  </StatusPill>
                  {canEdit && (
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-secondary"
                      aria-expanded={guestOf === booking.public_id}
                      onClick={() =>
                        setGuestOf(
                          guestOf === booking.public_id ? null : booking.public_id,
                        )
                      }
                    >
                      Bill and link
                    </button>
                  )}
                  {canEdit && booking.status === "booked" && (
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-primary"
                      disabled={act.isPending}
                      onClick={() =>
                        act.mutate({ id: booking.public_id, action: "check-in" })
                      }
                    >
                      Check in
                    </button>
                  )}
                  {canEdit && booking.status === "checked_in" && (
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-primary"
                      disabled={act.isPending}
                      onClick={() =>
                        act.mutate({ id: booking.public_id, action: "check-out" })
                      }
                    >
                      Check out
                    </button>
                  )}
                  {canEdit &&
                    ["booked", "checked_in"].includes(booking.status) && (
                      <button
                        type="button"
                        className="cybrez-button cybrez-button-secondary"
                        onClick={() => {
                          open(booking);
                          window.scrollTo({ top: 0 });
                        }}
                      >
                        Edit
                      </button>
                    )}
                  {canEdit && booking.status === "booked" && (
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-danger"
                      onClick={() => {
                        if (window.confirm("Cancel this booking?")) {
                          act.mutate({ id: booking.public_id, action: "cancel" });
                        }
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
                {canEdit && guestOf === booking.public_id && (
                  <BookingGuest
                    organizationId={organizationId}
                    booking={booking}
                    currency={currency}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
