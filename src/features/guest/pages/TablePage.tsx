import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { guestApi } from "../api";
import GuestLayout from "../components/GuestLayout";
import MenuOrder from "../components/MenuOrder";
import { recentOrders, rememberOrder } from "../recentOrders";

/** What opens after scanning the code on a table. */
export default function TablePage() {
  const token = useParams().token!;
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery({
    queryKey: ["guest-table", token],
    queryFn: () => guestApi.table(token),
  });
  const earlier = recentOrders(token);

  return (
    <GuestLayout
      title={data?.restaurant_name}
      subtitle={data?.table_name}
      loading={isLoading}
      error={data ? undefined : error}
    >
      {earlier.length > 0 && (
        <nav className="cybrez-module-actions" aria-label="Your orders">
          {earlier.map((order) => (
            <Link
              key={order.token}
              className="cybrez-button cybrez-button-secondary"
              to={`/o/${order.token}`}
              state={{ table: token }}
            >
              Your order {order.number}
            </Link>
          ))}
        </nav>
      )}
      {data && (
        <MenuOrder
          menu={data}
          askName
          payment={data.payment_note ?? "You pay at the counter."}
          refresh={["guest-table"]}
          send={(order) => guestApi.orderAtTable(token, order)}
          onSent={(order) => {
            rememberOrder(token, order.token, order.number);
            navigate(`/o/${order.token}`, { state: { table: token } });
          }}
        />
      )}
    </GuestLayout>
  );
}
