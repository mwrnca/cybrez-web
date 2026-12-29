import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import { ErrorNote } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { formatUserFacingError } from "@/utils/errorUtils";

import {
  RESTAURANT_KEYS,
  restaurantApi,
  type RestaurantOrder,
  type RestaurantOrderStatus,
} from "../api";

const COLUMNS: {
  status: RestaurantOrderStatus;
  title: string;
  next: { to: RestaurantOrderStatus; label: string };
  back?: { to: RestaurantOrderStatus; label: string };
}[] = [
  { status: "new", title: "New", next: { to: "cooking", label: "Start cooking" } },
  {
    status: "cooking",
    title: "Cooking",
    next: { to: "ready", label: "Ready" },
    back: { to: "new", label: "Back to new" },
  },
  {
    status: "ready",
    title: "Ready",
    next: { to: "served", label: "Served" },
    back: { to: "cooking", label: "Back to cooking" },
  },
];
const LATE_MINUTES = 20;

/** Two short tones, made here, so no sound file is needed. */
function ring(audio: AudioContext) {
  [0, 0.25].forEach((delay, index) => {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = index ? 880 : 660;
    volume.gain.value = 0.2;
    tone.connect(volume).connect(audio.destination);
    tone.start(audio.currentTime + delay);
    tone.stop(audio.currentTime + delay + 0.2);
  });
}

function Ticket({
  order,
  column,
  now,
  canCook,
  busy,
  onMove,
}: {
  order: RestaurantOrder;
  column: (typeof COLUMNS)[number];
  now: number;
  canCook: boolean;
  busy: boolean;
  onMove: (status: RestaurantOrderStatus) => void;
}) {
  const minutes = Math.max(0, dayjs(now).diff(order.created_at, "minute"));
  const late = minutes >= LATE_MINUTES && order.status !== "ready";
  return (
    <li className={late ? "is-late" : ""}>
      <div className="cybrez-module-row">
        <strong>
          {order.number} · {order.place}
        </strong>
        <span>{minutes} min</span>
      </div>
      {order.guest_name && <span>For {order.guest_name}</span>}
      <ul className="cybrez-ticket-lines">
        {order.lines.map((line, index) => (
          <li key={index}>
            <b>{line.quantity}</b> {line.name}
          </li>
        ))}
      </ul>
      {order.note && <p className="cybrez-guest-note">{order.note}</p>}
      {canCook && (
        <div className="cybrez-module-actions">
          <button
            type="button"
            className="cybrez-button cybrez-button-primary"
            disabled={busy}
            onClick={() => onMove(column.next.to)}
          >
            {column.next.label}
          </button>
          {column.back && (
            <button
              type="button"
              className="cybrez-button cybrez-button-ghost"
              disabled={busy}
              onClick={() => onMove(column.back!.to)}
            >
              {column.back.label}
            </button>
          )}
          <button
            type="button"
            className="cybrez-button cybrez-button-ghost"
            disabled={busy}
            onClick={() => {
              if (window.confirm(`Cancel order ${order.number}?`)) onMove("cancelled");
            }}
          >
            Cancel
          </button>
        </div>
      )}
    </li>
  );
}

/** The live screen for the chefs. New orders come in by themselves. */
export default function KitchenBoard({
  organizationId,
  canCook,
}: {
  organizationId: string;
  canCook: boolean;
}) {
  const [now, setNow] = useState(Date.now);
  const [audio, setAudio] = useState<AudioContext | null>(null);
  const highest = useRef<number | null>(null);
  const orders = useQuery({
    queryKey: ["restaurant-orders", organizationId, "open"],
    queryFn: () => restaurantApi(organizationId).orders("open"),
    staleTime: 0,
    refetchInterval: 5_000,
    refetchIntervalInBackground: true,
  });
  const move = useAction(
    ({ id, status }: { id: string; status: RestaurantOrderStatus }) =>
      restaurantApi(organizationId).move(id, status),
    RESTAURANT_KEYS,
    "Unable to change this order.",
  );
  const open = orders.data;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const last = Math.max(0, ...open.map((order) => order.number));
    if (highest.current !== null && last > highest.current && audio) ring(audio);
    highest.current = Math.max(highest.current ?? 0, last);
  }, [open, audio]);

  useEffect(() => () => void audio?.close(), [audio]);

  return (
    <>
      <div className="cybrez-module-row">
        <p role="status">
          {orders.error
            ? "No connection. The orders below may be old."
            : open?.length
              ? `${open.length} open ${open.length === 1 ? "order" : "orders"}`
              : "No open orders. New ones appear here by themselves."}
        </p>
        <button
          type="button"
          className="cybrez-button cybrez-button-secondary"
          aria-pressed={!!audio}
          onClick={() => {
            // Browsers allow sound only after a person pressed something.
            if (audio) return setAudio(null);
            const next = new AudioContext();
            ring(next);
            setAudio(next);
          }}
        >
          {audio ? "Sound is on" : "Turn sound on"}
        </button>
      </div>
      <ErrorNote
        message={
          move.message ??
          (orders.error ? formatUserFacingError(orders.error) : null)
        }
      />
      <div className="cybrez-board cybrez-kitchen">
        {COLUMNS.map((column) => {
          const here = (open ?? []).filter((order) => order.status === column.status);
          return (
            <section key={column.status} className="cybrez-card cybrez-module-panel">
              <h2>
                {column.title} ({here.length})
              </h2>
              <ul>
                {here.map((order) => (
                  <Ticket
                    key={order.public_id}
                    order={order}
                    column={column}
                    now={now}
                    canCook={canCook}
                    busy={move.isPending}
                    onMove={(status) => move.mutate({ id: order.public_id, status })}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
