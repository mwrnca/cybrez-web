import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { formatUserFacingError } from "@/utils/errorUtils";
import { formatMoney } from "@/utils/money";

import {
  RESTAURANT_KEYS,
  restaurantApi,
  type MenuItem,
  type RestaurantSettings,
} from "../api";

const EMPTY = { section: "", name: "", description: "", price: "" };

export default function MenuTab({
  organizationId,
  settings,
}: {
  organizationId: string;
  settings: RestaurantSettings;
}) {
  const api = restaurantApi(organizationId);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [form, setForm] = useState(EMPTY);
  const menu = useQuery({
    queryKey: ["restaurant-menu", organizationId],
    queryFn: api.menu,
  });
  const items = menu.data ?? [];
  const sections = [...new Set(items.map((item) => item.section))];
  const save = useAction(
    () =>
      api.saveItem(editing?.public_id ?? null, {
        section: form.section,
        name: form.name,
        description: form.description || null,
        price: Number(form.price),
      }),
    RESTAURANT_KEYS,
    "Check the name and the price.",
  );
  const available = useAction(
    (item: MenuItem) => api.setAvailable(item.public_id, !item.is_available),
    RESTAURANT_KEYS,
    "Unable to change this dish.",
  );
  const remove = useAction(
    api.deleteItem,
    RESTAURANT_KEYS,
    "Unable to delete this dish.",
  );

  function edit(item: MenuItem | null) {
    setEditing(item);
    setForm(
      item
        ? {
            section: item.section,
            name: item.name,
            description: item.description ?? "",
            price: String(item.price),
          }
        : // Most people add the dishes of one heading after each other.
          { ...EMPTY, section: form.section },
    );
    save.reset();
  }

  return (
    <>
      {settings.can_manage && (
        <form
          className="cybrez-card cybrez-module-panel cybrez-module-form"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate(undefined, { onSuccess: () => edit(null) });
          }}
        >
          <h2>{editing ? `Change ${editing.name}` : "Add to the menu"}</h2>
          <Field label="Heading, for example Drinks">
            <input
              className="cybrez-input"
              list="menu-sections"
              value={form.section}
              maxLength={60}
              onChange={(event) => setForm({ ...form, section: event.target.value })}
              required
            />
          </Field>
          <datalist id="menu-sections">
            {sections.map((section) => (
              <option key={section} value={section} />
            ))}
          </datalist>
          <Field label="Name">
            <input
              className="cybrez-input"
              value={form.name}
              maxLength={120}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              required
            />
          </Field>
          <Field label="Description (optional)">
            <input
              className="cybrez-input"
              value={form.description}
              maxLength={500}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
            />
          </Field>
          <Field label={`Price in ${settings.currency}`}>
            <input
              className="cybrez-input"
              type="number"
              min={0}
              max={1_000_000}
              step="0.01"
              inputMode="decimal"
              value={form.price}
              onChange={(event) => setForm({ ...form, price: event.target.value })}
              required
            />
          </Field>
          <ErrorNote message={save.message} />
          <div className="cybrez-module-actions">
            <button
              className="cybrez-button cybrez-button-primary"
              disabled={save.isPending}
            >
              {editing ? "Save" : "Add"}
            </button>
            {editing && (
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
      <ErrorNote
        message={
          available.message ??
          remove.message ??
          (menu.error ? formatUserFacingError(menu.error) : null)
        }
      />
      {menu.isSuccess && items.length === 0 && (
        <section className="cybrez-card cybrez-module-panel">
          <h2>The menu is empty</h2>
          <p className="cybrez-muted">
            {settings.can_manage
              ? "Add your first dish or drink above."
              : "Ask a manager or the head of the kitchen to add the dishes."}
          </p>
        </section>
      )}
      {sections.map((section) => (
        <section key={section} className="cybrez-card cybrez-module-panel">
          <h2>{section}</h2>
          <ul className="cybrez-module-list">
            {items
              .filter((item) => item.section === section)
              .map((item) => (
                <li key={item.public_id}>
                  <div>
                    <strong>
                      {item.name} · {formatMoney(item.price, settings.currency)}
                    </strong>
                    {item.description && (
                      <span className="cybrez-muted">{item.description}</span>
                    )}
                    {!item.is_available && <span>Sold out</span>}
                  </div>
                  <div className="cybrez-module-actions">
                    {settings.can_cook && (
                      <button
                        type="button"
                        className="cybrez-button cybrez-button-secondary"
                        disabled={available.isPending}
                        onClick={() => available.mutate(item)}
                      >
                        {item.is_available ? "Mark sold out" : "Available again"}
                      </button>
                    )}
                    {settings.can_manage && (
                      <>
                        <button
                          type="button"
                          className="cybrez-button cybrez-button-secondary"
                          onClick={() => {
                            edit(item);
                            window.scrollTo({ top: 0 });
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="cybrez-button cybrez-button-danger"
                          onClick={() => {
                            if (window.confirm(`Delete ${item.name}?`)) {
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
      ))}
    </>
  );
}
