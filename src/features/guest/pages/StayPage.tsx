import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field, StatusPill } from "@/components/module";
import { CATEGORIES, REQUEST_STATUS, type OrderCategory } from "@/features/hotel/api";
import { useAction } from "@/hooks/useAction";
import { formatDay } from "@/utils/dates";
import { formatUserFacingError } from "@/utils/errorUtils";
import { formatMoney } from "@/utils/money";

import { guestApi, type Stay } from "../api";
import GuestLayout from "../components/GuestLayout";
import MenuOrder from "../components/MenuOrder";
import OrderCard from "../components/OrderCard";

const KEYS = ["guest-stay"];

function RoomService({ token, onDone }: { token: string; onDone: () => void }) {
  const [table, setTable] = useState("");
  const menu = useQuery({
    queryKey: ["guest-stay-menu", token],
    queryFn: () => guestApi.stayMenu(token),
  });
  if (menu.isLoading) return <p>Loading the menu...</p>;
  if (!menu.data) {
    return <ErrorNote message={formatUserFacingError(menu.error)} />;
  }
  return (
    <>
      <button
        type="button"
        className="cybrez-button cybrez-button-secondary"
        onClick={onDone}
      >
        Back to your stay
      </button>
      <MenuOrder
        menu={menu.data}
        payment="This goes on your room bill."
        refresh={["guest-stay-menu", ...KEYS]}
        send={(order) =>
          guestApi.orderDuringStay(token, { ...order, table_id: table || null })
        }
        onSent={onDone}
        extra={
          menu.data.tables.length > 0 && (
            <Field label="Where do you want to eat?">
              <select
                className="cybrez-select"
                value={table}
                onChange={(event) => setTable(event.target.value)}
              >
                <option value="">In my room</option>
                {menu.data.tables.map((item) => (
                  <option key={item.public_id} value={item.public_id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>
          )
        }
      />
    </>
  );
}

function Requests({ token, stay }: { token: string; stay: Stay }) {
  const [category, setCategory] = useState<OrderCategory>("request");
  const [details, setDetails] = useState("");
  const ask = useAction(
    () => guestApi.ask(token, { category, details }),
    KEYS,
    "Your request was not sent. Please try again.",
  );
  return (
    <section className="cybrez-card cybrez-module-panel">
      <h2>Ask for something</h2>
      {stay.status === "checked_in" && (
        <form
          className="cybrez-module-panel cybrez-plain"
          onSubmit={(event) => {
            event.preventDefault();
            ask.mutate(undefined, { onSuccess: () => setDetails("") });
          }}
        >
          <Field label="Kind">
            <select
              className="cybrez-select"
              value={category}
              onChange={(event) => setCategory(event.target.value as OrderCategory)}
            >
              <option value="request">Something for the room</option>
              <option value="laundry">Laundry</option>
              {!stay.restaurant && <option value="food">Food</option>}
            </select>
          </Field>
          <Field label="What do you need?">
            <textarea
              className="cybrez-textarea"
              rows={2}
              maxLength={1000}
              placeholder="For example: two more towels"
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              required
            />
          </Field>
          <ErrorNote message={ask.message} />
          <button
            className="cybrez-button cybrez-button-primary"
            disabled={ask.isPending}
          >
            {ask.isPending ? "Sending..." : "Send"}
          </button>
        </form>
      )}
      <ul className="cybrez-module-list">
        {stay.requests.map((request, index) => (
          <li key={index}>
            <div>
              <strong>{CATEGORIES[request.category]}</strong>
              <span>{request.details}</span>
            </div>
            <StatusPill tone={REQUEST_STATUS[request.status].tone}>
              {REQUEST_STATUS[request.status].label}
            </StatusPill>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A hotel guest's own page, from the link of their booking. */
export default function StayPage() {
  const token = useParams().token!;
  const [ordering, setOrdering] = useState(false);
  const { data: stay, isLoading, error } = useQuery({
    queryKey: ["guest-stay", token],
    queryFn: () => guestApi.stay(token),
    staleTime: 0,
    refetchInterval: 15_000,
  });
  const act = useAction(
    (action: "check-in" | "check-out" | "cancel") =>
      guestApi.stayAction(token, action),
    KEYS,
    "This did not work. Please try again.",
  );
  const inside = stay?.status === "checked_in";

  return (
    <GuestLayout
      title={stay?.hotel_name}
      subtitle={stay && `Welcome, ${stay.guest_name}`}
      loading={isLoading}
      error={stay ? undefined : error}
    >
      {stay && ordering && inside && (
        <RoomService
          token={token}
          onDone={() => {
            setOrdering(false);
            window.scrollTo({ top: 0 });
          }}
        />
      )}
      {stay && !(ordering && inside) && (
        <>
          <section className="cybrez-card cybrez-module-panel">
            <h2>Room {stay.room_number}</h2>
            <p>
              {stay.room_type} · {formatDay(stay.check_in)} to{" "}
              {formatDay(stay.check_out)} · {stay.guests}{" "}
              {stay.guests === 1 ? "guest" : "guests"}
            </p>
            {stay.status === "cancelled" && (
              <p role="status">This booking was cancelled.</p>
            )}
            {stay.status === "checked_out" && (
              <p role="status">You have checked out. Thank you for your stay!</p>
            )}
            {stay.arrival_note && (
              <p className="cybrez-guest-note cybrez-module-text">
                {stay.arrival_note}
              </p>
            )}
            <ErrorNote message={act.message} />
            {stay.status === "booked" && (
              <>
                {!stay.self_check_in ? (
                  <p>Please check in at the front desk when you arrive.</p>
                ) : stay.check_in_problem ? (
                  <p>{stay.check_in_problem}</p>
                ) : null}
                <div className="cybrez-module-actions">
                  {stay.self_check_in && (
                    <button
                      type="button"
                      className="cybrez-button cybrez-button-primary"
                      disabled={!!stay.check_in_problem || act.isPending}
                      onClick={() => act.mutate("check-in")}
                    >
                      Check in
                    </button>
                  )}
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-secondary"
                    disabled={act.isPending}
                    onClick={() => {
                      if (window.confirm("Cancel this booking?")) act.mutate("cancel");
                    }}
                  >
                    Cancel booking
                  </button>
                </div>
              </>
            )}
            {inside && stay.restaurant && (
              <button
                type="button"
                className="cybrez-button cybrez-button-primary"
                onClick={() => {
                  setOrdering(true);
                  window.scrollTo({ top: 0 });
                }}
              >
                {stay.restaurant.is_open ? "Order food" : "See the menu"}
              </button>
            )}
          </section>

          {stay.orders.map((order) => (
            <OrderCard key={order.token} order={order} />
          ))}
          {(inside || stay.requests.length > 0) && (
            <Requests token={token} stay={stay} />
          )}

          {(stay.bill.total > 0 || stay.bill.paid > 0) && (
            <section className="cybrez-card cybrez-module-panel">
              <h2>Your bill</h2>
              <ul className="cybrez-order-lines">
                <li>
                  <span>
                    Room, {stay.bill.nights}{" "}
                    {stay.bill.nights === 1 ? "night" : "nights"}
                  </span>
                  <span>{formatMoney(stay.bill.room, stay.currency)}</span>
                </li>
                {stay.bill.food > 0 && (
                  <li>
                    <span>Food and drinks</span>
                    <span>{formatMoney(stay.bill.food, stay.currency)}</span>
                  </li>
                )}
                {stay.bill.paid > 0 && (
                  <li>
                    <span>Paid</span>
                    <span>−{formatMoney(stay.bill.paid, stay.currency)}</span>
                  </li>
                )}
                <li>
                  <strong>{stay.bill.due < 0 ? "You get back" : "To pay"}</strong>
                  <strong>
                    {formatMoney(Math.abs(stay.bill.due), stay.currency)}
                  </strong>
                </li>
              </ul>
              {stay.bill.due > 0 && (
                <p>{stay.payment_note ?? "Please pay at the front desk."}</p>
              )}
            </section>
          )}
          {inside && (
            <section className="cybrez-card cybrez-module-panel">
              <h2>Leaving?</h2>
              {!stay.self_check_in ? (
                <p>Please check out at the front desk.</p>
              ) : (
                <>
                  {stay.check_out_problem && <p>{stay.check_out_problem}</p>}
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-primary"
                    disabled={!!stay.check_out_problem || act.isPending}
                    onClick={() => {
                      if (window.confirm("Check out now?")) act.mutate("check-out");
                    }}
                  >
                    Check out
                  </button>
                </>
              )}
            </section>
          )}
        </>
      )}
    </GuestLayout>
  );
}
