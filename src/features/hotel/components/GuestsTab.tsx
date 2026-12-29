import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field } from "@/components/module";
import { CurrencyField } from "@/components/module/CurrencyField";
import { LinkButtons, LocalNote, QrCode } from "@/components/module/QrLink";
import { useAction } from "@/hooks/useAction";

import { HOTEL_KEYS, hotelApi, type GuestSettings } from "../api";

/** Which kitchen cooks for the rooms. */
function RestaurantChoice({
  organizationId,
  settings,
}: {
  organizationId: string;
  settings: GuestSettings;
}) {
  const api = hotelApi(organizationId);
  const current = settings.restaurant;
  const now = !current ? "none" : current.is_own ? "own" : current.organization_id;
  const [choice, setChoice] = useState(now);
  const choices = useQuery({
    queryKey: ["hotel-restaurant-choices", organizationId],
    queryFn: api.restaurantChoices,
  });
  const save = useAction(
    () => api.chooseRestaurant(choice),
    HOTEL_KEYS,
    "Unable to save this choice.",
  );
  // Somebody else may have connected a restaurant that I do not run.
  const others = [...(choices.data ?? [])];
  if (
    current &&
    !current.is_own &&
    !others.some((item) => item.organization_id === current.organization_id)
  ) {
    others.push(current);
  }
  return (
    <form
      className="cybrez-card cybrez-module-panel cybrez-module-form"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate();
      }}
    >
      <h2>Restaurant</h2>
      <p className="cybrez-muted">
        Guests order food from their room, and it goes on their room bill.
      </p>
      <Field label="Who cooks for the rooms?">
        <select
          className="cybrez-select"
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
        >
          <option value="none">No restaurant</option>
          <option value="own">A restaurant inside this hotel</option>
          {others.map((item) => (
            <option key={item.organization_id} value={item.organization_id}>
              {item.name}
            </option>
          ))}
        </select>
      </Field>
      <p className="cybrez-muted">
        You can also connect a restaurant that is its own organization, if you are
        an owner or admin there.
      </p>
      <ErrorNote message={save.message} />
      <div className="cybrez-module-actions">
        <button
          className="cybrez-button cybrez-button-primary"
          disabled={save.isPending || choice === now}
        >
          Save
        </button>
        {current && (
          <Link
            className="cybrez-button cybrez-button-secondary"
            to={`/organizations/${current.organization_id}/restaurant`}
          >
            Open the restaurant
          </Link>
        )}
      </div>
    </form>
  );
}

export default function GuestsTab({
  organizationId,
  settings,
  canManage,
  canConnect,
}: {
  organizationId: string;
  settings: GuestSettings;
  canManage: boolean;
  canConnect: boolean;
}) {
  const [form, setForm] = useState({
    online_booking: settings.online_booking,
    self_check_in: settings.self_check_in,
    arrival_note: settings.arrival_note ?? "",
    payment_note: settings.payment_note ?? "",
    currency: settings.currency,
  });
  const save = useAction(
    () =>
      hotelApi(organizationId).saveGuestSettings({
        ...form,
        arrival_note: form.arrival_note || null,
        payment_note: form.payment_note || null,
      }),
    HOTEL_KEYS,
    "Unable to save.",
  );
  const set = (values: Partial<typeof form>) => setForm({ ...form, ...values });
  const path = `/h/${settings.token}`;

  return (
    <>
      <section className="cybrez-card cybrez-module-panel">
        <h2>Code for the hotel</h2>
        <p className="cybrez-muted">
          {settings.online_booking
            ? "Put this code at the door or on your website. New guests book a free room themselves."
            : "Guests can book here after a manager turns on “Guests can book a room themselves”."}
        </p>
        <LocalNote />
        <QrCode path={path} label="Code to book a room" />
        <div className="cybrez-module-actions">
          <LinkButtons path={path} />
          <Link
            className="cybrez-button cybrez-button-secondary"
            to={`/organizations/${organizationId}/hotel/code`}
          >
            Print
          </Link>
        </div>
        <p className="cybrez-muted">
          Each guest also has their own link. Find it under “Bookings”, with “Bill
          and link”.
        </p>
      </section>
      {canManage && (
        <form
          className="cybrez-card cybrez-module-panel cybrez-module-form"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <h2>What guests do themselves</h2>
          <label className="cybrez-check">
            <input
              type="checkbox"
              checked={form.online_booking}
              onChange={(event) => set({ online_booking: event.target.checked })}
            />
            <span>Guests can book a room themselves</span>
          </label>
          <label className="cybrez-check">
            <input
              type="checkbox"
              checked={form.self_check_in}
              onChange={(event) => set({ self_check_in: event.target.checked })}
            />
            <span>Guests can check in and check out themselves</span>
          </label>
          <Field label="Shown after check-in: where the key is, the Wi-Fi, breakfast">
            <textarea
              className="cybrez-textarea"
              rows={3}
              maxLength={2000}
              value={form.arrival_note}
              onChange={(event) => set({ arrival_note: event.target.value })}
            />
          </Field>
          <Field label="Shown with the bill: how to pay, for example a till number">
            <textarea
              className="cybrez-textarea"
              rows={2}
              maxLength={500}
              value={form.payment_note}
              onChange={(event) => set({ payment_note: event.target.value })}
            />
          </Field>
          <CurrencyField
            value={form.currency}
            onChange={(currency) => set({ currency })}
          />
          <ErrorNote message={save.message} />
          <div className="cybrez-module-actions">
            <button
              className="cybrez-button cybrez-button-primary"
              disabled={save.isPending}
            >
              Save
            </button>
            {save.isSuccess && <span role="status">Saved.</span>}
          </div>
        </form>
      )}
      {canConnect && (
        <RestaurantChoice
          key={settings.restaurant?.organization_id ?? "none"}
          organizationId={organizationId}
          settings={settings}
        />
      )}
    </>
  );
}
