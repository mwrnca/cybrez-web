import { useState } from "react";

import { ErrorNote, StatusPill } from "@/components/module";
import { useAction } from "@/hooks/useAction";

import {
  HOTEL_KEYS,
  hotelApi,
  type HousekeepingStatus,
  type Room,
} from "../api";

const COLUMNS: {
  status: HousekeepingStatus;
  title: string;
  steps: { to: HousekeepingStatus; label: string }[];
}[] = [
  {
    status: "clean",
    title: "To clean",
    steps: [{ to: "inspect", label: "Cleaned" }],
  },
  {
    status: "inspect",
    title: "To inspect",
    steps: [
      { to: "ready", label: "Ready" },
      { to: "clean", label: "Clean again" },
    ],
  },
  {
    status: "ready",
    title: "Ready",
    steps: [{ to: "clean", label: "Needs cleaning" }],
  },
];

function RoomCard({
  room,
  steps,
  canEdit,
  saving,
  onMove,
}: {
  room: Room;
  steps: { to: HousekeepingStatus; label: string }[];
  canEdit: boolean;
  saving: boolean;
  onMove: (status: HousekeepingStatus, note: string) => void;
}) {
  const [note, setNote] = useState(room.housekeeping_note ?? "");
  return (
    <li>
      <div className="cybrez-module-row">
        <strong>Room {room.number}</strong>
        {room.occupied && <StatusPill tone="info">Guest inside</StatusPill>}
      </div>
      <span className="cybrez-muted">{room.room_type_name}</span>
      {canEdit ? (
        <>
          <input
            className="cybrez-input"
            aria-label={`Note for room ${room.number}`}
            placeholder="Note (optional)"
            value={note}
            maxLength={255}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="cybrez-module-actions">
            {steps.map((step) => (
              <button
                key={step.to}
                type="button"
                className="cybrez-button cybrez-button-secondary"
                disabled={saving}
                onClick={() => onMove(step.to, note)}
              >
                {step.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        room.housekeeping_note && <span>{room.housekeeping_note}</span>
      )}
    </li>
  );
}

export default function HousekeepingTab({
  organizationId,
  rooms,
  canEdit,
}: {
  organizationId: string;
  rooms: Room[];
  canEdit: boolean;
}) {
  const move = useAction(
    (input: { id: string; status: HousekeepingStatus; note: string }) =>
      hotelApi(organizationId).setHousekeeping(input.id, input.status, input.note),
    HOTEL_KEYS,
    "Unable to change this room.",
  );
  return (
    <>
      <ErrorNote message={move.message} />
      <div className="cybrez-board">
        {COLUMNS.map((column) => {
          const inColumn = rooms.filter(
            (room) => room.housekeeping_status === column.status,
          );
          return (
            <section
              key={column.status}
              className="cybrez-card cybrez-module-panel"
            >
              <h2>
                {column.title} ({inColumn.length})
              </h2>
              <ul>
                {inColumn.map((room) => (
                  <RoomCard
                    key={room.public_id}
                    room={room}
                    steps={column.steps}
                    canEdit={canEdit}
                    saving={move.isPending}
                    onMove={(status, note) =>
                      move.mutate({ id: room.public_id, status, note })
                    }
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
