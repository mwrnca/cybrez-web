import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field } from "@/components/module";
import { LinkButtons, LocalNote, QrCode } from "@/components/module/QrLink";
import { tableNames } from "@/features/guest/cart";
import { useAction } from "@/hooks/useAction";
import { formatUserFacingError } from "@/utils/errorUtils";

import { RESTAURANT_KEYS, restaurantApi } from "../api";

export default function TablesTab({
  organizationId,
  canManage,
}: {
  organizationId: string;
  canManage: boolean;
}) {
  const api = restaurantApi(organizationId);
  const [name, setName] = useState("Table");
  const [first, setFirst] = useState(1);
  const [last, setLast] = useState(10);
  const [single, setSingle] = useState("");
  const tables = useQuery({
    queryKey: ["restaurant-tables", organizationId],
    queryFn: api.tables,
  });
  const existing = (tables.data ?? []).map((table) => table.name);
  const names = tableNames(name, first, Math.min(last, first + 99), existing);
  const add = useAction(api.addTables, RESTAURANT_KEYS, "Unable to add tables.");
  const change = useAction(
    (run: () => Promise<unknown>) => run(),
    RESTAURANT_KEYS,
    "Unable to change this table.",
  );

  return (
    <>
      {canManage && (
        <div className="cybrez-two-columns">
          <form
            className="cybrez-card cybrez-module-panel"
            onSubmit={(event) => {
              event.preventDefault();
              add.mutate(names);
            }}
          >
            <h2>Add many tables</h2>
            <Field label="Name">
              <input
                className="cybrez-input"
                value={name}
                maxLength={30}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </Field>
            <Field label="From number">
              <input
                className="cybrez-input"
                type="number"
                min={1}
                max={999}
                value={first}
                onChange={(event) => setFirst(Number(event.target.value))}
                required
              />
            </Field>
            <Field label="To number">
              <input
                className="cybrez-input"
                type="number"
                min={first}
                max={first + 99}
                value={last}
                onChange={(event) => setLast(Number(event.target.value))}
                required
              />
            </Field>
            <button
              className="cybrez-button cybrez-button-primary"
              disabled={add.isPending || names.length === 0}
            >
              {names.length
                ? `Add ${names.length} ${names.length === 1 ? "table" : "tables"}`
                : "These tables exist already"}
            </button>
          </form>
          <form
            className="cybrez-card cybrez-module-panel"
            onSubmit={(event) => {
              event.preventDefault();
              add.mutate([single], { onSuccess: () => setSingle("") });
            }}
          >
            <h2>Add one place</h2>
            <p className="cybrez-muted">
              Any place can have a code: the bar, the garden, or “Takeaway” at the
              counter.
            </p>
            <Field label="Name">
              <input
                className="cybrez-input"
                value={single}
                maxLength={40}
                onChange={(event) => setSingle(event.target.value)}
                required
              />
            </Field>
            <button
              className="cybrez-button cybrez-button-primary"
              disabled={add.isPending}
            >
              Add
            </button>
          </form>
        </div>
      )}
      <ErrorNote
        message={
          add.message ??
          change.message ??
          (tables.error ? formatUserFacingError(tables.error) : null)
        }
      />
      <section className="cybrez-card cybrez-module-panel">
        <div className="cybrez-module-row">
          <h2>Codes</h2>
          {existing.length > 0 && (
            <Link
              className="cybrez-button cybrez-button-primary"
              to={`/organizations/${organizationId}/restaurant/codes`}
            >
              Print all codes
            </Link>
          )}
        </div>
        <p className="cybrez-muted">
          Guests scan the code, order, and follow their food on their own phone. They
          do not need an account.
        </p>
        <LocalNote />
        {tables.isSuccess && existing.length === 0 && (
          <p>No tables yet. {!canManage && "Ask a manager to add them."}</p>
        )}
        <ul className="cybrez-codes">
          {tables.data?.map((table) => (
            <li key={table.public_id}>
              <strong>{table.name}</strong>
              <QrCode path={`/t/${table.token}`} label={`Code for ${table.name}`} />
              <div className="cybrez-module-actions">
                <LinkButtons path={`/t/${table.token}`} />
                {canManage && (
                  <>
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-ghost"
                      onClick={() => {
                        const next = window.prompt("New name", table.name)?.trim();
                        if (next && next !== table.name) {
                          change.mutate(() => api.renameTable(table.public_id, next));
                        }
                      }}
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-ghost"
                      onClick={() => {
                        if (
                          window.confirm(
                            "Make a new code? The printed one stops working.",
                          )
                        ) {
                          change.mutate(() => api.newCode(table.public_id));
                        }
                      }}
                    >
                      New code
                    </button>
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-ghost"
                      onClick={() => {
                        if (window.confirm(`Delete ${table.name} and its code?`)) {
                          change.mutate(() => api.deleteTable(table.public_id));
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
    </>
  );
}
