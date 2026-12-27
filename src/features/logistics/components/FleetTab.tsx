import { useState } from "react";

import { ErrorNote, Field, StatusPill } from "@/components/module";
import { useAction } from "@/hooks/useAction";

import {
  LOGISTICS_KEYS,
  logisticsApi,
  type Driver,
  type Vehicle,
} from "../api";

export default function FleetTab({
  organizationId,
  vehicles,
  drivers,
  members,
  canManage,
}: {
  organizationId: string;
  vehicles: Vehicle[];
  drivers: Driver[];
  members: { user_id: string; user_full_name: string; role: string }[];
  canManage: boolean;
}) {
  const api = logisticsApi(organizationId);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [name, setName] = useState("");
  const [plate, setPlate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [userId, setUserId] = useState("");

  function edit(next: Vehicle | null) {
    setVehicle(next);
    setName(next?.name ?? "");
    setPlate(next?.plate ?? "");
    setIsActive(next?.is_active ?? true);
  }
  const save = useAction(
    () =>
      api.saveVehicle(vehicle?.public_id ?? null, {
        name,
        plate,
        is_active: isActive,
      }),
    LOGISTICS_KEYS,
    "Unable to save this vehicle.",
  );
  const remove = useAction(
    api.deleteVehicle,
    LOGISTICS_KEYS,
    "Unable to delete this vehicle.",
  );
  const addDriver = useAction(
    () => api.addDriver(userId),
    LOGISTICS_KEYS,
    "Unable to add this driver.",
  );
  const removeDriver = useAction(
    api.removeDriver,
    LOGISTICS_KEYS,
    "Unable to remove this driver.",
  );
  const possible = members.filter(
    (member) =>
      !["viewer", "student"].includes(member.role) &&
      !drivers.some((driver) => driver.user_id === member.user_id),
  );

  return (
    <div className="cybrez-two-columns">
      <section className="cybrez-card cybrez-module-panel">
        <h2>Vehicles</h2>
        {canManage && (
          <form
            className="cybrez-module-form"
            onSubmit={(event) => {
              event.preventDefault();
              save.mutate(undefined, { onSuccess: () => edit(null) });
            }}
          >
            <Field label="Name, for example White van">
              <input
                className="cybrez-input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={80}
                required
              />
            </Field>
            <Field label="Number plate">
              <input
                className="cybrez-input"
                value={plate}
                onChange={(event) => setPlate(event.target.value)}
                maxLength={20}
                required
              />
            </Field>
            <Field label="State">
              <select
                className="cybrez-select"
                value={isActive ? "yes" : "no"}
                onChange={(event) => setIsActive(event.target.value === "yes")}
              >
                <option value="yes">In use</option>
                <option value="no">Not in use</option>
              </select>
            </Field>
            <ErrorNote message={save.message ?? remove.message} />
            <div className="cybrez-module-actions">
              <button
                className="cybrez-button cybrez-button-primary"
                disabled={save.isPending}
              >
                {vehicle ? "Save vehicle" : "Add vehicle"}
              </button>
              {vehicle && (
                <button
                  type="button"
                  className="cybrez-button cybrez-button-secondary"
                  onClick={() => edit(null)}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
        {vehicles.length === 0 && (
          <p className="cybrez-muted">No vehicles yet.</p>
        )}
        <ul className="cybrez-module-list">
          {vehicles.map((item) => (
            <li key={item.public_id}>
              <div>
                <strong>{item.name}</strong>
                <span className="cybrez-muted">{item.plate}</span>
              </div>
              <div className="cybrez-module-actions">
                {!item.is_active && <StatusPill>Not in use</StatusPill>}
                {canManage && (
                  <>
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-secondary"
                      onClick={() => edit(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-danger"
                      onClick={() => {
                        if (window.confirm(`Delete ${item.plate}?`)) {
                          remove.mutate(item.public_id);
                        }
                      }}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="cybrez-card cybrez-module-panel">
        <h2>Drivers</h2>
        {canManage && (
          <form
            className="cybrez-module-form"
            onSubmit={(event) => {
              event.preventDefault();
              addDriver.mutate(undefined, { onSuccess: () => setUserId("") });
            }}
          >
            <Field label="Member">
              <select
                className="cybrez-select"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                required
              >
                <option value="">Choose a member</option>
                {possible.map((member) => (
                  <option key={member.user_id} value={member.user_id}>
                    {member.user_full_name}
                  </option>
                ))}
              </select>
            </Field>
            <ErrorNote message={addDriver.message ?? removeDriver.message} />
            <div className="cybrez-module-actions">
              <button
                className="cybrez-button cybrez-button-primary"
                disabled={addDriver.isPending}
              >
                Add driver
              </button>
            </div>
          </form>
        )}
        {drivers.length === 0 && <p className="cybrez-muted">No drivers yet.</p>}
        <ul className="cybrez-module-list">
          {drivers.map((driver) => (
            <li key={driver.user_id}>
              <strong>{driver.full_name}</strong>
              {canManage && (
                <button
                  type="button"
                  className="cybrez-button cybrez-button-danger"
                  onClick={() => {
                    if (window.confirm(`Remove ${driver.full_name} as driver?`)) {
                      removeDriver.mutate(driver.user_id);
                    }
                  }}
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
