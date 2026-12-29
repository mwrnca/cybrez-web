import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import { ErrorNote, Field } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { dayKey } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";
import { formatMoney } from "@/utils/money";

import { guestApi } from "../api";
import GuestLayout from "../components/GuestLayout";

/** The hotel's public page: choose nights, choose a room, done. */
export default function HotelDoorPage() {
  const token = useParams().token!;
  const navigate = useNavigate();
  const today = dayKey(new Date());
  const [dates, setDates] = useState({
    check_in: today,
    check_out: dayjs(today).add(1, "day").format("YYYY-MM-DD"),
  });
  const [roomType, setRoomType] = useState("");
  const [guest, setGuest] = useState({ name: "", phone: "", guests: 1 });
  const { data, isLoading, error } = useQuery({
    queryKey: ["guest-hotel", token, dates],
    queryFn: () => guestApi.hotel(token, dates),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
  const nights = dayjs(dates.check_out).diff(dates.check_in, "day");
  const chosen = data?.room_types.find((type) => type.public_id === roomType);
  const book = useAction(
    () =>
      guestApi.book(token, {
        ...dates,
        room_type_id: roomType,
        guest_name: guest.name,
        guest_phone: guest.phone,
        guests: guest.guests,
        notes: null,
      }),
    ["guest-hotel"],
    "Check your name, phone number and dates.",
  );

  function setCheckIn(day: string) {
    if (!day) return;
    const next = dayjs(day).add(1, "day").format("YYYY-MM-DD");
    setDates({
      check_in: day,
      check_out: dates.check_out > day ? dates.check_out : next,
    });
  }

  return (
    <GuestLayout
      title={data?.hotel_name}
      subtitle={data?.description}
      loading={isLoading}
      // Only a broken link closes the page. Wrong dates are shown below.
      error={!data ? error : undefined}
    >
      {data && !data.online_booking && (
        <p className="cybrez-guest-note">
          This hotel does not take bookings here. Please ask at the front desk.
        </p>
      )}
      {data?.online_booking && (
        <form
          className="cybrez-module-panel cybrez-plain"
          onSubmit={(event) => {
            event.preventDefault();
            book.mutate(undefined, {
              onSuccess: (stay) => navigate(`/stay/${stay.token}`, { replace: true }),
            });
          }}
        >
          <section className="cybrez-card cybrez-module-panel">
            <h2>When?</h2>
            <Field label="You arrive">
              <input
                className="cybrez-input"
                type="date"
                min={today}
                value={dates.check_in}
                onChange={(event) => setCheckIn(event.target.value)}
                required
              />
            </Field>
            <Field label="You leave">
              <input
                className="cybrez-input"
                type="date"
                min={dayjs(dates.check_in).add(1, "day").format("YYYY-MM-DD")}
                value={dates.check_out}
                onChange={(event) =>
                  event.target.value &&
                  setDates({ ...dates, check_out: event.target.value })
                }
                required
              />
            </Field>
          </section>

          <section className="cybrez-card cybrez-module-panel">
            <h2>Which room?</h2>
            {error ? (
              <ErrorNote message={formatUserFacingError(error)} />
            ) : (
              data.room_types.length === 0 && (
                <p>No room is free on these days. Try other days.</p>
              )
            )}
            {!error &&
              data.room_types.map((type) => (
                <label
                  key={type.public_id}
                  className={`cybrez-choice${
                    type.public_id === roomType ? " is-chosen" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="room-type"
                    required
                    checked={type.public_id === roomType}
                    onChange={() => setRoomType(type.public_id)}
                  />
                  <strong>{type.name}</strong>
                  <span>
                    Up to {type.capacity} {type.capacity === 1 ? "guest" : "guests"}
                    {type.nightly_price > 0 &&
                      ` · ${formatMoney(type.nightly_price, data.currency)} a night`}
                  </span>
                  {type.description && <span>{type.description}</span>}
                </label>
              ))}
          </section>

          {chosen && !error && (
            <section className="cybrez-card cybrez-module-panel">
              <h2>Who?</h2>
              <Field label="Your name">
                <input
                  className="cybrez-input"
                  autoComplete="name"
                  value={guest.name}
                  maxLength={160}
                  onChange={(event) => setGuest({ ...guest, name: event.target.value })}
                  required
                />
              </Field>
              <Field label="Your phone number">
                <input
                  className="cybrez-input"
                  type="tel"
                  autoComplete="tel"
                  value={guest.phone}
                  maxLength={40}
                  minLength={7}
                  onChange={(event) =>
                    setGuest({ ...guest, phone: event.target.value })
                  }
                  required
                />
              </Field>
              <Field label="How many guests?">
                <input
                  className="cybrez-input"
                  type="number"
                  min={1}
                  max={chosen.capacity}
                  value={guest.guests}
                  onChange={(event) =>
                    setGuest({ ...guest, guests: Number(event.target.value) })
                  }
                  required
                />
              </Field>
              {chosen.nightly_price > 0 && (
                <p>
                  {nights} {nights === 1 ? "night" : "nights"}:{" "}
                  <strong>
                    {formatMoney(chosen.nightly_price * nights, data.currency)}
                  </strong>
                </p>
              )}
              <p className="cybrez-muted">
                The hotel uses your name and phone number for this booking.
                Next you get your own page. Save it, because it opens your booking.
              </p>
              <ErrorNote message={book.message} />
              <button
                className="cybrez-button cybrez-button-primary"
                disabled={book.isPending}
              >
                {book.isPending ? "Booking..." : "Book this room"}
              </button>
            </section>
          )}
        </form>
      )}
    </GuestLayout>
  );
}
