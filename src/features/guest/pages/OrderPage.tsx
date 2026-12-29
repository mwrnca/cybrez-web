import { Link, useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote } from "@/components/module";
import { useAction } from "@/hooks/useAction";

import { guestApi } from "../api";
import GuestLayout from "../components/GuestLayout";
import OrderCard from "../components/OrderCard";

/** Follow one order. It reloads by itself. */
export default function OrderPage() {
  const token = useParams().token!;
  const table = (useLocation().state as { table?: string } | null)?.table;
  const { data: order, isLoading, error } = useQuery({
    queryKey: ["guest-order", token],
    queryFn: () => guestApi.order(token),
    staleTime: 0,
    refetchInterval: (query) =>
      query.state.data &&
      (query.state.data.status === "cancelled" ||
        (query.state.data.status === "served" && query.state.data.is_paid))
        ? false
        : 8_000,
  });
  const cancel = useAction(
    () => guestApi.cancelOrder(token),
    ["guest-order"],
    "This order could not be cancelled.",
  );

  return (
    <GuestLayout
      title={order?.restaurant_name}
      subtitle={order?.place}
      loading={isLoading}
      error={order ? undefined : error}
    >
      {order && (
        <>
          <OrderCard order={order}>
            {order.status !== "cancelled" && (
              <p role="status">
                {order.on_room_bill
                  ? "This is on your room bill."
                  : order.is_paid
                    ? "Paid. Thank you!"
                    : (order.payment_note ?? "You pay at the counter.")}
              </p>
            )}
            <ErrorNote message={cancel.message} />
            {order.status === "new" && !order.is_paid && (
              <button
                type="button"
                className="cybrez-button cybrez-button-secondary"
                disabled={cancel.isPending}
                onClick={() => {
                  if (window.confirm("Cancel this order?")) cancel.mutate();
                }}
              >
                Cancel this order
              </button>
            )}
          </OrderCard>
          {table && (
            <Link className="cybrez-button cybrez-button-primary" to={`/t/${table}`}>
              Order something more
            </Link>
          )}
        </>
      )}
    </GuestLayout>
  );
}
