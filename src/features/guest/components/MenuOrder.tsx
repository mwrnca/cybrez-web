import { useState, type ReactNode } from "react";

import { ErrorNote, Field } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { formatMoney } from "@/utils/money";

import type { GuestMenu, GuestOrder, GuestOrderInput } from "../api";
import {
  cartLines,
  cartTotal,
  changeQuantity,
  MAX_QUANTITY,
  newRequestKey,
  type Cart,
} from "../cart";

/** The menu with plus and minus buttons, and the order below it. */
export default function MenuOrder({
  menu,
  askName,
  extra,
  payment,
  refresh,
  send,
  onSent,
}: {
  menu: GuestMenu;
  /** At a shared place such as the counter, a name helps to find the guest. */
  askName?: boolean;
  extra?: ReactNode;
  /** One line about how this order is paid. */
  payment: string;
  /** The lists to reload when the server says that the menu changed. */
  refresh: string[];
  send: (order: GuestOrderInput) => Promise<GuestOrder>;
  onSent: (order: GuestOrder) => void;
}) {
  const [cart, setCart] = useState<Cart>({});
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [requestKey, setRequestKey] = useState(newRequestKey);
  const items = menu.sections.flatMap((section) => section.items);
  const lines = cartLines(cart, items);
  const total = cartTotal(cart, items);
  const chosen = items.filter((item) =>
    lines.some((line) => line.item_id === item.public_id),
  );
  const reload = useAction(async () => {}, refresh, "");
  const order = useAction(
    () =>
      send({
        request_key: requestKey,
        lines,
        expected_total: total,
        guest_name: name || null,
        note: note || null,
      }),
    refresh,
    "Your order was not sent. Please try again.",
  );

  function change(id: string, step: number) {
    setCart(changeQuantity(cart, id, step));
    // Another order needs another key.
    setRequestKey(newRequestKey());
    order.reset();
  }

  return (
    <>
      {!menu.is_open && (
        <p className="cybrez-guest-note" role="status">
          The kitchen is closed now. You can read the menu, but not order.
        </p>
      )}
      {items.length === 0 && <p>There is nothing on the menu yet.</p>}
      {menu.sections.map((section) => (
        <section key={section.name} className="cybrez-card cybrez-module-panel">
          <h2>{section.name}</h2>
          <ul className="cybrez-menu">
            {section.items.map((item) => (
              <li key={item.public_id}>
                <div>
                  <strong>{item.name}</strong>
                  {item.description && (
                    <span className="cybrez-muted">{item.description}</span>
                  )}
                  <span className="cybrez-menu-price">
                    {formatMoney(item.price, menu.currency)}
                  </span>
                </div>
                {!item.is_available ? (
                  <span className="cybrez-muted">Sold out</span>
                ) : (
                  menu.is_open && (
                    <div className="cybrez-quantity">
                      {!!cart[item.public_id] && (
                        <>
                          <button
                            type="button"
                            className="cybrez-button cybrez-button-secondary"
                            aria-label={`One ${item.name} less`}
                            onClick={() => change(item.public_id, -1)}
                          >
                            −
                          </button>
                          <b aria-live="polite">{cart[item.public_id]}</b>
                        </>
                      )}
                      <button
                        type="button"
                        className="cybrez-button cybrez-button-secondary"
                        aria-label={`Add ${item.name}`}
                        disabled={cart[item.public_id] >= MAX_QUANTITY}
                        onClick={() => change(item.public_id, 1)}
                      >
                        +
                      </button>
                    </div>
                  )
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}

      {menu.is_open && lines.length > 0 && (
        <>
          <form
            id="order"
            className="cybrez-card cybrez-module-panel"
            onSubmit={(event) => {
              event.preventDefault();
              order.mutate(undefined, {
                onSuccess: onSent,
                // A dish or price may have changed, so show the newest menu.
                onError: () => reload.mutate(),
              });
            }}
          >
            <h2>Your order</h2>
            <ul className="cybrez-order-lines">
              {chosen.map((item) => (
                <li key={item.public_id}>
                  <span>
                    {cart[item.public_id]} × {item.name}
                  </span>
                  <span>
                    {formatMoney(item.price * cart[item.public_id], menu.currency)}
                  </span>
                </li>
              ))}
              <li>
                <strong>Total</strong>
                <strong>{formatMoney(total, menu.currency)}</strong>
              </li>
            </ul>
            {extra}
            {askName && (
              <Field label="Your name (optional)">
                <input
                  className="cybrez-input"
                  value={name}
                  maxLength={80}
                  autoComplete="given-name"
                  onChange={(event) => setName(event.target.value)}
                />
              </Field>
            )}
            <Field label="A note for the kitchen, such as an allergy (optional)">
              <textarea
                className="cybrez-textarea"
                rows={2}
                value={note}
                maxLength={500}
                onChange={(event) => setNote(event.target.value)}
              />
            </Field>
            <p className="cybrez-muted">{payment}</p>
            <ErrorNote message={order.message} />
            <button
              className="cybrez-button cybrez-button-primary"
              disabled={order.isPending}
            >
              {order.isPending ? "Sending..." : "Send to the kitchen"}
            </button>
          </form>
          <a className="cybrez-order-bar" href="#order">
            <span>See your order</span>
            <strong>{formatMoney(total, menu.currency)}</strong>
          </a>
        </>
      )}
    </>
  );
}
