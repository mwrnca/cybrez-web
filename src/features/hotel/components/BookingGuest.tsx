import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field } from "@/components/module";
import { LinkButtons, LocalNote, QrCode } from "@/components/module/QrLink";
import { useAction } from "@/hooks/useAction";
import { formatUserFacingError } from "@/utils/errorUtils";
import { formatMoney } from "@/utils/money";

import { HOTEL_KEYS, hotelApi, type Booking } from "../api";

/** The bill of one stay, and the link for the guest. */
export default function BookingGuest({
  organizationId,
  booking,
  currency,
}: {
  organizationId: string;
  booking: Booking;
  currency: string;
}) {
  const api = hotelApi(organizationId);
  const [paid, setPaid] = useState(String(booking.bill.paid));
  const link = useQuery({
    queryKey: ["hotel-guest-link", booking.public_id],
    queryFn: () => api.guestLink(booking.public_id, false),
  });
  const renew = useAction(
    () => api.guestLink(booking.public_id, true),
    ["hotel-guest-link"],
    "Unable to make a new link.",
  );
  const pay = useAction(
    () => api.setPaid(booking.public_id, Number(paid)),
    HOTEL_KEYS,
    "Check the amount.",
  );
  const { bill } = booking;
  const path = `/stay/${link.data}`;

  return (
    <div className="cybrez-two-columns cybrez-booking-guest">
      <div className="cybrez-module-panel cybrez-plain">
        <h3>Guest link</h3>
        <p className="cybrez-muted">
          Send this link or show the code to {booking.guest_name}. It opens their own
          page: check in, order, see the bill and check out.
        </p>
        <LocalNote />
        <ErrorNote
          message={
            renew.message ?? (link.error ? formatUserFacingError(link.error) : null)
          }
        />
        {link.data && (
          <>
            <QrCode path={path} label={`Code for ${booking.guest_name}`} />
            <div className="cybrez-module-actions">
              <LinkButtons path={path} />
              <button
                type="button"
                className="cybrez-button cybrez-button-ghost"
                disabled={renew.isPending}
                onClick={() => {
                  if (window.confirm("Make a new link? The old one stops working.")) {
                    renew.mutate();
                  }
                }}
              >
                New link
              </button>
            </div>
          </>
        )}
      </div>
      <form
        className="cybrez-module-panel cybrez-plain"
        onSubmit={(event) => {
          event.preventDefault();
          pay.mutate();
        }}
      >
        <h3>Bill</h3>
        <ul className="cybrez-order-lines">
          <li>
            <span>
              Room, {bill.nights} {bill.nights === 1 ? "night" : "nights"}
            </span>
            <span>{formatMoney(bill.room, currency)}</span>
          </li>
          <li>
            <span>Food and drinks</span>
            <span>{formatMoney(bill.food, currency)}</span>
          </li>
          <li>
            <strong>Total</strong>
            <strong>{formatMoney(bill.total, currency)}</strong>
          </li>
          <li>
            <span>{bill.due < 0 ? "To give back" : "Still to pay"}</span>
            <span>{formatMoney(Math.abs(bill.due), currency)}</span>
          </li>
        </ul>
        <Field label={`Paid in total so far, in ${currency}`}>
          <input
            className="cybrez-input"
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            value={paid}
            onChange={(event) => setPaid(event.target.value)}
            required
          />
        </Field>
        <ErrorNote message={pay.message} />
        <div className="cybrez-module-actions">
          <button
            className="cybrez-button cybrez-button-primary"
            disabled={pay.isPending}
          >
            Save payment
          </button>
          {bill.due > 0 && (
            <button
              type="button"
              className="cybrez-button cybrez-button-secondary"
              onClick={() => setPaid(String(bill.total))}
            >
              All of it
            </button>
          )}
          {pay.isSuccess && <span role="status">Saved.</span>}
        </div>
      </form>
    </div>
  );
}
