import { useEffect, useState } from "react";

import { ErrorNote, Field, StatusPill } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { formatMoment } from "@/utils/dates";

import {
  LOGISTICS_KEYS,
  logisticsApi,
  type Delivery,
  type Driver,
  type Vehicle,
} from "../api";
import { STATUSES } from "../statuses";
import DeliveryNotes from "./DeliveryNotes";

type Panel = "assign" | "proof" | "fail" | "notes" | "photo" | null;

function ProofPhoto({
  organizationId,
  deliveryId,
}: {
  organizationId: string;
  deliveryId: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let created: string | null = null;
    let closed = false;
    logisticsApi(organizationId)
      .proofPhoto(deliveryId)
      .then((photo) => {
        if (closed) return;
        created = URL.createObjectURL(photo);
        setUrl(created);
      })
      .catch(() => setFailed(true));
    return () => {
      closed = true;
      if (created) URL.revokeObjectURL(created);
    };
  }, [organizationId, deliveryId]);
  if (failed) return <ErrorNote message="Unable to open the photo." />;
  return url ? (
    <img className="cybrez-proof-photo" src={url} alt="Proof of delivery" />
  ) : (
    <p className="cybrez-muted">Opening photo...</p>
  );
}

export default function DeliveryCard({
  organizationId,
  delivery,
  canWork,
  canManage,
  drivers,
  vehicles,
  onEdit,
}: {
  organizationId: string;
  delivery: Delivery;
  canWork: boolean;
  canManage: boolean;
  drivers: Driver[];
  vehicles: Vehicle[];
  onEdit?: () => void;
}) {
  const api = logisticsApi(organizationId);
  const id = delivery.public_id;
  const [panel, setPanel] = useState<Panel>(null);
  const [driverId, setDriverId] = useState(delivery.driver_id ?? "");
  const [vehicleId, setVehicleId] = useState(delivery.vehicle_public_id ?? "");
  const [reason, setReason] = useState("");
  const [receivedBy, setReceivedBy] = useState(delivery.recipient_name);
  const [photo, setPhoto] = useState<File | null>(null);

  // One mutation for every button, so only one thing happens at a time.
  const act = useAction(
    (run: () => Promise<unknown>) => run(),
    LOGISTICS_KEYS,
    "Unable to change this delivery.",
  );
  const run = (action: () => Promise<unknown>) =>
    act.mutate(action, { onSuccess: () => setPanel(null) });
  const toggle = (next: Panel) => {
    act.reset();
    setPanel(panel === next ? null : next);
  };

  const { status } = delivery;
  const waiting = status === "pending" || status === "assigned";
  const active = ["assigned", "picked_up", "in_transit"].includes(status);

  return (
    <li className="cybrez-delivery">
      <div>
        <strong>{delivery.title}</strong>
        <span>
          {delivery.pickup_address} → {delivery.dropoff_address}
        </span>
        <span className="cybrez-muted">
          {formatMoment(delivery.scheduled_start)} –{" "}
          {formatMoment(delivery.scheduled_end)}
        </span>
        <span className="cybrez-muted">
          For {delivery.recipient_name}
          {delivery.recipient_phone && (
            <>
              {" · "}
              <a href={`tel:${delivery.recipient_phone}`}>
                {delivery.recipient_phone}
              </a>
            </>
          )}
        </span>
        {delivery.driver_name && (
          <span className="cybrez-muted">
            {delivery.driver_name} · {delivery.vehicle_name}
          </span>
        )}
        {delivery.route_notes && <span>{delivery.route_notes}</span>}
        {delivery.failure_reason && (
          <span>Why it failed: {delivery.failure_reason}</span>
        )}
        {delivery.received_by && (
          <span>
            Received by {delivery.received_by}
            {delivery.finished_at && `, ${formatMoment(delivery.finished_at)}`}
          </span>
        )}
      </div>

      <div className="cybrez-module-actions">
        <StatusPill tone={STATUSES[status].tone}>
          {STATUSES[status].label}
        </StatusPill>
        {canWork && status === "assigned" && (
          <button
            type="button"
            className="cybrez-button cybrez-button-primary"
            disabled={act.isPending}
            onClick={() => run(() => api.setStatus(id, "picked_up"))}
          >
            Picked up
          </button>
        )}
        {canWork && status === "picked_up" && (
          <button
            type="button"
            className="cybrez-button cybrez-button-primary"
            disabled={act.isPending}
            onClick={() => run(() => api.setStatus(id, "in_transit"))}
          >
            On the way
          </button>
        )}
        {canWork && status === "in_transit" && (
          <button
            type="button"
            className="cybrez-button cybrez-button-primary"
            onClick={() => toggle("proof")}
          >
            Deliver
          </button>
        )}
        {canManage && waiting && (
          <button
            type="button"
            className="cybrez-button cybrez-button-secondary"
            onClick={() => toggle("assign")}
          >
            {status === "pending" ? "Assign" : "Change driver"}
          </button>
        )}
        {canManage && (status === "assigned" || status === "failed") && (
          <button
            type="button"
            className="cybrez-button cybrez-button-secondary"
            disabled={act.isPending}
            onClick={() => run(() => api.setStatus(id, "pending"))}
          >
            {status === "failed" ? "Try again" : "Unassign"}
          </button>
        )}
        {canWork && active && (
          <button
            type="button"
            className="cybrez-button cybrez-button-danger"
            onClick={() => toggle("fail")}
          >
            Failed
          </button>
        )}
        {status === "delivered" && (
          <button
            type="button"
            className="cybrez-button cybrez-button-secondary"
            onClick={() => toggle("photo")}
          >
            Proof
          </button>
        )}
        <button
          type="button"
          className="cybrez-button cybrez-button-ghost"
          onClick={() => toggle("notes")}
        >
          Notes
        </button>
        {onEdit && canManage && waiting && (
          <button
            type="button"
            className="cybrez-button cybrez-button-ghost"
            onClick={onEdit}
          >
            Edit
          </button>
        )}
        {canManage && status === "pending" && (
          <button
            type="button"
            className="cybrez-button cybrez-button-danger"
            disabled={act.isPending}
            onClick={() => {
              if (window.confirm(`Delete ${delivery.title}?`)) {
                run(() => api.deleteDelivery(id));
              }
            }}
          >
            Delete
          </button>
        )}
      </div>

      <ErrorNote message={act.message} />

      {panel === "assign" && (
        <form
          className="cybrez-delivery-extra"
          onSubmit={(event) => {
            event.preventDefault();
            run(() => api.assign(id, driverId, vehicleId));
          }}
        >
          <Field label="Driver">
            <select
              className="cybrez-select"
              value={driverId}
              onChange={(event) => setDriverId(event.target.value)}
              required
            >
              <option value="">Choose a driver</option>
              {drivers.map((driver) => (
                <option key={driver.user_id} value={driver.user_id}>
                  {driver.full_name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Vehicle">
            <select
              className="cybrez-select"
              value={vehicleId}
              onChange={(event) => setVehicleId(event.target.value)}
              required
            >
              <option value="">Choose a vehicle</option>
              {vehicles
                .filter((vehicle) => vehicle.is_active)
                .map((vehicle) => (
                  <option key={vehicle.public_id} value={vehicle.public_id}>
                    {vehicle.name} ({vehicle.plate})
                  </option>
                ))}
            </select>
          </Field>
          <button
            className="cybrez-button cybrez-button-primary"
            disabled={act.isPending}
          >
            Save driver
          </button>
        </form>
      )}

      {panel === "fail" && (
        <form
          className="cybrez-delivery-extra"
          onSubmit={(event) => {
            event.preventDefault();
            run(() => api.setStatus(id, "failed", reason));
          }}
        >
          <Field label="Why did it fail?">
            <input
              className="cybrez-input"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={500}
              required
            />
          </Field>
          <button
            className="cybrez-button cybrez-button-danger"
            disabled={act.isPending}
          >
            Mark as failed
          </button>
        </form>
      )}

      {panel === "proof" && (
        <form
          className="cybrez-delivery-extra"
          onSubmit={(event) => {
            event.preventDefault();
            if (photo) run(() => api.sendProof(id, receivedBy, photo));
          }}
        >
          <Field label="Who received it?">
            <input
              className="cybrez-input"
              value={receivedBy}
              onChange={(event) => setReceivedBy(event.target.value)}
              maxLength={160}
              required
            />
          </Field>
          <Field label="Photo (PNG or JPG, up to 10 MB)">
            <input
              className="cybrez-input"
              type="file"
              accept=".png,.jpg,.jpeg,image/png,image/jpeg"
              onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
              required
            />
          </Field>
          <button
            className="cybrez-button cybrez-button-primary"
            disabled={act.isPending}
          >
            {act.isPending ? "Sending..." : "Mark as delivered"}
          </button>
        </form>
      )}

      {panel === "photo" && (
        <ProofPhoto organizationId={organizationId} deliveryId={id} />
      )}
      {panel === "notes" && (
        <DeliveryNotes
          organizationId={organizationId}
          deliveryId={id}
          canWrite={canWork}
        />
      )}
    </li>
  );
}
