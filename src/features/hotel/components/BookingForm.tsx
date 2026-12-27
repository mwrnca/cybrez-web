import { useState } from "react";
import dayjs from "dayjs";

import { ErrorNote, Field } from "@/components/module";
import { useAction } from "@/hooks/useAction";

import { HOTEL_KEYS, hotelApi, type Booking, type Room } from "../api";

export default function BookingForm({
  organizationId,
  rooms,
  booking,
  roomId,
  day,
  onClose,
}: {
  organizationId: string;
  rooms: Room[];
  booking: Booking | null;
  roomId?: string;
  day: string;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    room_id: booking?.room_public_id ?? roomId ?? "",
    guest_name: booking?.guest_name ?? "",
    guest_phone: booking?.guest_phone ?? "",
    guests: booking?.guests ?? 1,
    check_in: booking?.check_in ?? day,
    check_out:
      booking?.check_out ?? dayjs(day).add(1, "day").format("YYYY-MM-DD"),
    notes: booking?.notes ?? "",
  });
  const save = useAction(
    () =>
      hotelApi(organizationId).saveBooking(booking?.public_id ?? null, {
        ...form,
        guest_phone: form.guest_phone || null,
        notes: form.notes || null,
      }),
    HOTEL_KEYS,
    "Check the details. Check-out must be after check-in.",
  );
  const set = (values: Partial<typeof form>) => setForm({ ...form, ...values });
  const inside = booking?.status === "checked_in";

  return (
    <form
      className="cybrez-card cybrez-module-panel cybrez-module-form"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(undefined, { onSuccess: onClose });
      }}
    >
      <h2>{booking ? "Change booking" : "New booking"}</h2>
      <Field label="Room">
        <select
          className="cybrez-select"
          value={form.room_id}
          onChange={(event) => set({ room_id: event.target.value })}
          disabled={inside}
          required
        >
          <option value="">Choose a room</option>
          {rooms.map((room) => (
            <option key={room.public_id} value={room.public_id}>
              {room.number} · {room.room_type_name} (up to {room.capacity})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Guest name">
        <input
          className="cybrez-input"
          value={form.guest_name}
          onChange={(event) => set({ guest_name: event.target.value })}
          maxLength={160}
          required
        />
      </Field>
      <Field label="Phone (optional)">
        <input
          className="cybrez-input"
          type="tel"
          value={form.guest_phone}
          onChange={(event) => set({ guest_phone: event.target.value })}
          maxLength={40}
        />
      </Field>
      <Field label="Number of guests">
        <input
          className="cybrez-input"
          type="number"
          min={1}
          max={50}
          value={form.guests}
          onChange={(event) => set({ guests: Number(event.target.value) })}
          required
        />
      </Field>
      <Field label="Check-in">
        <input
          className="cybrez-input"
          type="date"
          value={form.check_in}
          onChange={(event) => set({ check_in: event.target.value })}
          disabled={inside}
          required
        />
      </Field>
      <Field label="Check-out">
        <input
          className="cybrez-input"
          type="date"
          value={form.check_out}
          min={dayjs(form.check_in).add(1, "day").format("YYYY-MM-DD")}
          onChange={(event) => set({ check_out: event.target.value })}
          required
        />
      </Field>
      <Field label="Notes (optional)">
        <textarea
          className="cybrez-textarea"
          rows={2}
          value={form.notes}
          onChange={(event) => set({ notes: event.target.value })}
          maxLength={2000}
        />
      </Field>
      <ErrorNote message={save.message} />
      <div className="cybrez-module-actions">
        <button
          className="cybrez-button cybrez-button-primary"
          disabled={save.isPending}
        >
          {save.isPending ? "Saving..." : "Save booking"}
        </button>
        <button
          type="button"
          className="cybrez-button cybrez-button-secondary"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </form>
  );
}
