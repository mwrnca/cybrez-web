import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field, StatusPill } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { dayKey, formatMoment } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";

import {
  HOTEL_KEYS,
  hotelApi,
  type OrderCategory,
  type OrderStatus,
} from "../api";

const CATEGORIES: Record<OrderCategory, string> = {
  food: "Food",
  laundry: "Laundry",
  request: "Request",
};
const STATUSES: Record<
  OrderStatus,
  { label: string; tone: "info" | "warning" | "success" | "danger" }
> = {
  new: { label: "New", tone: "info" },
  in_progress: { label: "In progress", tone: "warning" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

export default function OrdersTab({
  organizationId,
  canEdit,
}: {
  organizationId: string;
  canEdit: boolean;
}) {
  const today = dayKey(new Date());
  const [showAll, setShowAll] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [category, setCategory] = useState<OrderCategory>("food");
  const [details, setDetails] = useState("");
  const orders = useQuery({
    queryKey: ["hotel-orders", organizationId, showAll],
    queryFn: () => hotelApi(organizationId).orders(!showAll),
    refetchInterval: 30_000,
  });
  const bookings = useQuery({
    queryKey: ["hotel-bookings", organizationId, today, "inside"],
    queryFn: () => hotelApi(organizationId).bookings(today, today),
  });
  const inside = (bookings.data ?? []).filter(
    (booking) => booking.status === "checked_in",
  );
  const create = useAction(
    () =>
      hotelApi(organizationId).createOrder({
        booking_id: bookingId,
        category,
        details,
      }),
    HOTEL_KEYS,
    "Unable to add this order.",
  );
  const move = useAction(
    ({ id, status }: { id: string; status: OrderStatus }) =>
      hotelApi(organizationId).setOrderStatus(id, status),
    HOTEL_KEYS,
    "Unable to change this order.",
  );

  return (
    <>
      {canEdit && (
        <form
          className="cybrez-card cybrez-module-panel cybrez-module-form"
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate(undefined, { onSuccess: () => setDetails("") });
          }}
        >
          <h2>New order</h2>
          {inside.length === 0 ? (
            <p className="cybrez-muted">
              No guest is checked in, so there is nobody to order for.
            </p>
          ) : (
            <>
              <Field label="Guest">
                <select
                  className="cybrez-select"
                  value={bookingId}
                  onChange={(event) => setBookingId(event.target.value)}
                  required
                >
                  <option value="">Choose a guest</option>
                  {inside.map((booking) => (
                    <option key={booking.public_id} value={booking.public_id}>
                      Room {booking.room_number} · {booking.guest_name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Kind">
                <select
                  className="cybrez-select"
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as OrderCategory)
                  }
                >
                  {Object.entries(CATEGORIES).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="What does the guest need?">
                <textarea
                  className="cybrez-textarea"
                  rows={2}
                  maxLength={1000}
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  required
                />
              </Field>
              <div className="cybrez-module-actions">
                <button
                  className="cybrez-button cybrez-button-primary"
                  disabled={create.isPending}
                >
                  {create.isPending ? "Adding..." : "Add order"}
                </button>
              </div>
            </>
          )}
        </form>
      )}
      <ErrorNote
        message={
          create.message ??
          move.message ??
          (orders.error ? formatUserFacingError(orders.error) : null)
        }
      />
      <section className="cybrez-card cybrez-module-panel">
        <div className="cybrez-module-row">
          <h2>{showAll ? "All orders" : "Open orders"}</h2>
          <button
            type="button"
            className="cybrez-button cybrez-button-ghost"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Show only open" : "Show all"}
          </button>
        </div>
        {orders.data?.length === 0 && (
          <p className="cybrez-muted">No orders here.</p>
        )}
        <ul className="cybrez-module-list">
          {orders.data?.map((order) => (
            <li key={order.public_id}>
              <div>
                <strong>
                  Room {order.room_number} · {CATEGORIES[order.category]}
                </strong>
                <span>{order.details}</span>
                <span className="cybrez-muted">
                  {order.guest_name} · {formatMoment(order.created_at)}
                </span>
              </div>
              <div className="cybrez-module-actions">
                <StatusPill tone={STATUSES[order.status].tone}>
                  {STATUSES[order.status].label}
                </StatusPill>
                {canEdit && ["new", "in_progress"].includes(order.status) && (
                  <>
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-primary"
                      disabled={move.isPending}
                      onClick={() =>
                        move.mutate({
                          id: order.public_id,
                          status:
                            order.status === "new" ? "in_progress" : "delivered",
                        })
                      }
                    >
                      {order.status === "new" ? "Start" : "Delivered"}
                    </button>
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-danger"
                      disabled={move.isPending}
                      onClick={() =>
                        move.mutate({ id: order.public_id, status: "cancelled" })
                      }
                    >
                      Cancel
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
