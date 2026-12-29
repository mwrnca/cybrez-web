import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import { ErrorNote, Field, StatusPill } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { dayKey, formatDay } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";
import { formatMoney } from "@/utils/money";

import {
  ORDER_STATUS,
  RESTAURANT_KEYS,
  restaurantApi,
  type RestaurantOrder,
  type RestaurantSettings,
} from "../api";

function OrderRow({
  order,
  settings,
  busy,
  onPaid,
}: {
  order: RestaurantOrder;
  settings: RestaurantSettings;
  busy: boolean;
  onPaid: (paid: boolean) => void;
}) {
  const payable = !order.on_room_bill && order.status !== "cancelled";
  return (
    <li>
      <div>
        <strong>
          {order.number} · {order.place} ·{" "}
          {formatMoney(order.total, settings.currency)}
        </strong>
        <span>
          {order.lines.map((line) => `${line.quantity} × ${line.name}`).join(", ")}
        </span>
        <span className="cybrez-muted">
          {dayjs(order.created_at).format("D MMM, HH:mm")}
          {order.guest_name && ` · ${order.guest_name}`}
          {order.on_room_bill && " · on the room bill"}
        </span>
      </div>
      <div className="cybrez-module-actions">
        <StatusPill tone={ORDER_STATUS[order.status].tone}>
          {ORDER_STATUS[order.status].label}
        </StatusPill>
        {payable && order.is_paid && <StatusPill tone="success">Paid</StatusPill>}
        {payable && settings.can_cook && (
          <button
            type="button"
            className={`cybrez-button ${
              order.is_paid ? "cybrez-button-ghost" : "cybrez-button-primary"
            }`}
            disabled={busy}
            onClick={() => onPaid(!order.is_paid)}
          >
            {order.is_paid ? "Not paid" : "Mark as paid"}
          </button>
        )}
      </div>
    </li>
  );
}

/** What was ordered and paid. CYBREZ writes it down, but moves no money. */
export default function RecordsTab({
  organizationId,
  settings,
}: {
  organizationId: string;
  settings: RestaurantSettings;
}) {
  const api = restaurantApi(organizationId);
  const today = dayKey(new Date());
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(today);
  const unpaid = useQuery({
    queryKey: ["restaurant-orders", organizationId, "unpaid"],
    queryFn: () => api.orders("unpaid"),
    refetchInterval: 15_000,
    staleTime: 0,
  });
  const day = useQuery({
    queryKey: ["restaurant-orders", organizationId, "day", end],
    queryFn: () => api.orders("day", end),
    staleTime: 0,
  });
  const report = useQuery({
    queryKey: ["restaurant-report", organizationId, start, end],
    queryFn: () => api.report(start, end),
    enabled: settings.can_manage,
    staleTime: 0,
  });
  const pay = useAction(
    ({ id, paid }: { id: string; paid: boolean }) => api.setPaid(id, paid),
    RESTAURANT_KEYS,
    "Unable to change this order.",
  );
  const problem = unpaid.error ?? day.error ?? report.error;
  const row = (order: RestaurantOrder) => (
    <OrderRow
      key={order.public_id}
      order={order}
      settings={settings}
      busy={pay.isPending}
      onPaid={(paid) => pay.mutate({ id: order.public_id, paid })}
    />
  );

  return (
    <>
      <ErrorNote
        message={pay.message ?? (problem ? formatUserFacingError(problem) : null)}
      />
      <section className="cybrez-card cybrez-module-panel">
        <h2>To be paid</h2>
        {unpaid.data?.length === 0 && (
          <p className="cybrez-muted">Everything is paid.</p>
        )}
        <ul className="cybrez-module-list">{unpaid.data?.map(row)}</ul>
      </section>

      <section className="cybrez-card cybrez-module-panel">
        <h2>Records</h2>
        <div className="cybrez-module-form is-row cybrez-module-panel cybrez-plain">
          {settings.can_manage && (
            <Field label="From">
              <input
                className="cybrez-input"
                type="date"
                max={end}
                value={start}
                onChange={(event) =>
                  event.target.value && setStart(event.target.value)
                }
              />
            </Field>
          )}
          <Field label={settings.can_manage ? "To" : "Day"}>
            <input
              className="cybrez-input"
              type="date"
              max={today}
              value={end}
              onChange={(event) => {
                const next = event.target.value;
                if (!next) return;
                setEnd(next);
                if (start > next || !settings.can_manage) setStart(next);
              }}
            />
          </Field>
        </div>
        {report.data && (
          <>
            <dl className="cybrez-numbers">
              {(
                [
                  ["Orders", String(report.data.orders)],
                  ["Total", formatMoney(report.data.total, settings.currency)],
                  ["Paid", formatMoney(report.data.paid, settings.currency)],
                  ["Not paid yet", formatMoney(report.data.unpaid, settings.currency)],
                  [
                    "On room bills",
                    formatMoney(report.data.on_room_bills, settings.currency),
                  ],
                  ["Cancelled orders", String(report.data.cancelled)],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {report.data.items.length > 0 && (
              <div className="cybrez-table-scroll">
                <table className="cybrez-module-table">
                  <thead>
                    <tr>
                      <th scope="col">Dish</th>
                      <th scope="col">Sold</th>
                      <th scope="col">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.data.items.map((item) => (
                      <tr key={item.name}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>{formatMoney(item.total, settings.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
        <h2>Orders on {formatDay(end)}</h2>
        {day.data?.length === 0 && (
          <p className="cybrez-muted">No orders on this day.</p>
        )}
        <ul className="cybrez-module-list">{day.data?.map(row)}</ul>
      </section>
    </>
  );
}
