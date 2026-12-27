import { useState } from "react";
import dayjs from "dayjs";

import { ErrorNote, Field } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { fromLocalInput, toLocalInput } from "@/utils/dates";

import { LOGISTICS_KEYS, logisticsApi, type Delivery } from "../api";

export default function DeliveryForm({
  organizationId,
  delivery,
  onClose,
}: {
  organizationId: string;
  delivery: Delivery | null;
  onClose: () => void;
}) {
  const [form, setForm] = useState(() => {
    const nextHour = dayjs().add(1, "hour").startOf("hour");
    return {
      title: delivery?.title ?? "",
      pickup_address: delivery?.pickup_address ?? "",
      dropoff_address: delivery?.dropoff_address ?? "",
      recipient_name: delivery?.recipient_name ?? "",
      recipient_phone: delivery?.recipient_phone ?? "",
      route_notes: delivery?.route_notes ?? "",
      scheduled_start: toLocalInput(
        delivery?.scheduled_start ?? nextHour.toISOString(),
      ),
      scheduled_end: toLocalInput(
        delivery?.scheduled_end ?? nextHour.add(1, "hour").toISOString(),
      ),
    };
  });
  const set = (values: Partial<typeof form>) => setForm({ ...form, ...values });
  const save = useAction(
    () =>
      logisticsApi(organizationId).saveDelivery(delivery?.public_id ?? null, {
        ...form,
        recipient_phone: form.recipient_phone || null,
        route_notes: form.route_notes || null,
        scheduled_start: fromLocalInput(form.scheduled_start),
        scheduled_end: fromLocalInput(form.scheduled_end),
      }),
    LOGISTICS_KEYS,
    "Check the details. The end must be after the start.",
  );

  return (
    <form
      className="cybrez-card cybrez-module-panel cybrez-module-form"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(undefined, { onSuccess: onClose });
      }}
    >
      <h2>{delivery ? "Change delivery" : "New delivery"}</h2>
      <Field label="What is delivered?">
        <input
          className="cybrez-input"
          value={form.title}
          onChange={(event) => set({ title: event.target.value })}
          maxLength={160}
          required
        />
      </Field>
      <Field label="Pick up from">
        <input
          className="cybrez-input"
          value={form.pickup_address}
          onChange={(event) => set({ pickup_address: event.target.value })}
          maxLength={255}
          required
        />
      </Field>
      <Field label="Deliver to">
        <input
          className="cybrez-input"
          value={form.dropoff_address}
          onChange={(event) => set({ dropoff_address: event.target.value })}
          maxLength={255}
          required
        />
      </Field>
      <Field label="Recipient name">
        <input
          className="cybrez-input"
          value={form.recipient_name}
          onChange={(event) => set({ recipient_name: event.target.value })}
          maxLength={160}
          required
        />
      </Field>
      <Field label="Recipient phone (optional)">
        <input
          className="cybrez-input"
          type="tel"
          value={form.recipient_phone}
          onChange={(event) => set({ recipient_phone: event.target.value })}
          maxLength={40}
        />
      </Field>
      <Field label="Start">
        <input
          className="cybrez-input"
          type="datetime-local"
          value={form.scheduled_start}
          onChange={(event) => set({ scheduled_start: event.target.value })}
          required
        />
      </Field>
      <Field label="End">
        <input
          className="cybrez-input"
          type="datetime-local"
          value={form.scheduled_end}
          onChange={(event) => set({ scheduled_end: event.target.value })}
          required
        />
      </Field>
      <Field label="Route notes (optional)">
        <textarea
          className="cybrez-textarea"
          rows={2}
          value={form.route_notes}
          onChange={(event) => set({ route_notes: event.target.value })}
          maxLength={2000}
        />
      </Field>
      <ErrorNote message={save.message} />
      <div className="cybrez-module-actions">
        <button
          className="cybrez-button cybrez-button-primary"
          disabled={save.isPending}
        >
          {save.isPending ? "Saving..." : "Save delivery"}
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
