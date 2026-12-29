import type { ReactNode } from "react";

import { StatusPill } from "@/components/module";
import { ORDER_STATUS } from "@/features/restaurant/api";
import { formatMoney } from "@/utils/money";

import type { GuestOrder } from "../api";

const STEPS = [
  { status: "new", label: "Sent" },
  { status: "cooking", label: "Cooking" },
  { status: "ready", label: "Ready" },
  { status: "served", label: "Served" },
] as const;

/** One order as the guest sees it: how far it is, and what it costs. */
export default function OrderCard({
  order,
  children,
}: {
  order: GuestOrder;
  children?: ReactNode;
}) {
  const reached = STEPS.findIndex((step) => step.status === order.status);
  return (
    <section className="cybrez-card cybrez-module-panel">
      <div className="cybrez-module-row">
        <h2>Order {order.number}</h2>
        {order.status === "cancelled" && (
          <StatusPill tone="danger">{ORDER_STATUS.cancelled.label}</StatusPill>
        )}
      </div>
      {order.status !== "cancelled" && (
        <ol className="cybrez-steps" aria-label="How far your order is">
          {STEPS.map((step, index) => (
            <li
              key={step.status}
              className={index <= reached ? "is-done" : ""}
              aria-current={index === reached ? "step" : undefined}
            >
              {step.label}
            </li>
          ))}
        </ol>
      )}
      <ul className="cybrez-order-lines">
        {order.lines.map((line, index) => (
          <li key={index}>
            <span>
              {line.quantity} × {line.name}
            </span>
            <span>{formatMoney(line.price * line.quantity, order.currency)}</span>
          </li>
        ))}
        <li>
          <strong>Total</strong>
          <strong>{formatMoney(order.total, order.currency)}</strong>
        </li>
      </ul>
      {order.note && <p className="cybrez-muted">Note: {order.note}</p>}
      {children}
    </section>
  );
}
