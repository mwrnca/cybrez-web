import { useState } from "react";

import { ErrorNote, Field } from "@/components/module";
import { CurrencyField } from "@/components/module/CurrencyField";
import { useAction } from "@/hooks/useAction";

import { RESTAURANT_KEYS, restaurantApi, type RestaurantSettings } from "../api";

export default function SettingsTab({
  organizationId,
  settings,
}: {
  organizationId: string;
  settings: RestaurantSettings;
}) {
  const api = restaurantApi(organizationId);
  const [open, setOpen] = useState(settings.is_open);
  const [currency, setCurrency] = useState(settings.currency);
  const [note, setNote] = useState(settings.payment_note ?? "");
  const save = useAction(
    () =>
      api.saveSettings({ is_open: open, currency, payment_note: note || null }),
    RESTAURANT_KEYS,
    "Unable to save.",
  );
  const disconnect = useAction(
    api.disconnectHotel,
    RESTAURANT_KEYS,
    "Unable to disconnect this hotel.",
  );
  return (
    <>
      <form
        className="cybrez-card cybrez-module-panel cybrez-module-form"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <h2>Settings</h2>
        <label className="cybrez-check">
          <input
            type="checkbox"
            checked={open}
            onChange={(event) => setOpen(event.target.checked)}
          />
          <span>The kitchen is open. Guests can order.</span>
        </label>
        <Field label="How guests pay, for example “Pay at the counter” or a till number">
          <textarea
            className="cybrez-textarea"
            rows={2}
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>
        <CurrencyField value={currency} onChange={setCurrency} />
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
      <section className="cybrez-card cybrez-module-panel">
        <h2>Hotels that order from this kitchen</h2>
        {settings.connected_hotels.length === 0 && (
          <p className="cybrez-muted">
            None. To connect one, open the hotel, then “Guest links”. You must be an
            owner or admin of both.
          </p>
        )}
        <ErrorNote message={disconnect.message} />
        <ul className="cybrez-module-list">
          {settings.connected_hotels.map((hotel) => (
            <li key={hotel.organization_id}>
              <div>
                <strong>{hotel.name}</strong>
              </div>
              {settings.can_disconnect && (
                <button
                  type="button"
                  className="cybrez-button cybrez-button-danger"
                  onClick={() => {
                    if (window.confirm(`Stop room service for ${hotel.name}?`)) {
                      disconnect.mutate(hotel.organization_id);
                    }
                  }}
                >
                  Disconnect
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
