import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, Field } from "@/components/module";
import { useAction } from "@/hooks/useAction";
import { formatMoney } from "@/utils/money";

import { HOTEL_KEYS, hotelApi, type Room, type RoomType } from "../api";

/** The choice in the list that makes a new room type. */
const NEW_TYPE = "new";

function PriceField({
  currency,
  value,
  onChange,
}: {
  currency: string;
  value: string;
  onChange: (price: string) => void;
}) {
  return (
    <Field label={`Price for one night in ${currency} (0 means no price)`}>
      <input
        className="cybrez-input"
        type="number"
        min={0}
        max={1_000_000}
        step="0.01"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      />
    </Field>
  );
}

export default function RoomsTab({
  organizationId,
  rooms,
  canManage,
  currency,
}: {
  organizationId: string;
  rooms: Room[];
  canManage: boolean;
  currency: string;
}) {
  const api = hotelApi(organizationId);
  const types = useQuery({
    queryKey: ["hotel-room-types", organizationId],
    queryFn: api.roomTypes,
  });
  const [type, setType] = useState<RoomType | null>(null);
  const [typeName, setTypeName] = useState("");
  const [capacity, setCapacity] = useState(2);
  const [price, setPrice] = useState("0");
  const [room, setRoom] = useState<Room | null>(null);
  const [number, setNumber] = useState("");
  const [typeId, setTypeId] = useState("");
  const [newTypeName, setNewTypeName] = useState("");
  const [newCapacity, setNewCapacity] = useState(2);
  const [newPrice, setNewPrice] = useState("0");
  // Without any types yet, the first room also makes the first type.
  const makesType = typeId === NEW_TYPE || types.data?.length === 0;

  function editType(next: RoomType | null) {
    setType(next);
    setTypeName(next?.name ?? "");
    setCapacity(next?.capacity ?? 2);
    setPrice(String(next?.nightly_price ?? 0));
  }
  function editRoom(next: Room | null) {
    setRoom(next);
    setNumber(next?.number ?? "");
    if (next) setTypeId(next.room_type_public_id);
  }

  const saveType = useAction(
    () =>
      api.saveRoomType(type?.public_id ?? null, {
        name: typeName,
        description: type?.description ?? null,
        capacity,
        nightly_price: Number(price),
      }),
    HOTEL_KEYS,
    "Unable to save this room type.",
  );
  const saveRoom = useAction(
    async () => {
      let roomTypeId = typeId;
      if (makesType) {
        const created = await api.saveRoomType(null, {
          name: newTypeName,
          description: null,
          capacity: newCapacity,
          nightly_price: Number(newPrice),
        });
        roomTypeId = created.data.public_id;
        // If saving the room fails now, trying again must not make it twice.
        setTypeId(roomTypeId);
        setNewTypeName("");
        await types.refetch();
      }
      return api.saveRoom(room?.public_id ?? null, {
        number,
        room_type_id: roomTypeId,
      });
    },
    HOTEL_KEYS,
    "Unable to save this room.",
  );
  const removeType = useAction(
    api.deleteRoomType,
    HOTEL_KEYS,
    "Unable to delete this room type.",
  );
  const removeRoom = useAction(
    api.deleteRoom,
    HOTEL_KEYS,
    "Unable to delete this room.",
  );

  return (
    <div className="cybrez-two-columns">
      <section className="cybrez-card cybrez-module-panel">
        <h2>Rooms</h2>
        {!canManage && (
          <p className="cybrez-muted">
            Only managers, admins and the owner can add rooms.
          </p>
        )}
        {canManage && (
          <form
            className="cybrez-module-form cybrez-module-panel"
            style={{ padding: 0 }}
            onSubmit={(event) => {
              event.preventDefault();
              saveRoom.mutate(undefined, { onSuccess: () => editRoom(null) });
            }}
          >
            <Field label="Room number">
              <input
                className="cybrez-input"
                value={number}
                onChange={(event) => setNumber(event.target.value)}
                maxLength={20}
                required
              />
            </Field>
            {types.data?.length !== 0 && (
              <Field label="Room type">
                <select
                  className="cybrez-select"
                  value={typeId}
                  onChange={(event) => setTypeId(event.target.value)}
                  required
                >
                  <option value="">Choose a type</option>
                  {types.data?.map((item) => (
                    <option key={item.public_id} value={item.public_id}>
                      {item.name}
                    </option>
                  ))}
                  <option value={NEW_TYPE}>+ New room type</option>
                </select>
              </Field>
            )}
            {makesType && (
              <>
                <Field label="Kind of room, for example Double">
                  <input
                    className="cybrez-input"
                    value={newTypeName}
                    onChange={(event) => setNewTypeName(event.target.value)}
                    maxLength={80}
                    required
                  />
                </Field>
                <Field label="Most guests in this kind of room">
                  <input
                    className="cybrez-input"
                    type="number"
                    min={1}
                    max={50}
                    value={newCapacity}
                    onChange={(event) =>
                      setNewCapacity(Number(event.target.value))
                    }
                    required
                  />
                </Field>
                <PriceField currency={currency} value={newPrice} onChange={setNewPrice} />
              </>
            )}
            <ErrorNote message={saveRoom.message ?? removeRoom.message} />
            <div className="cybrez-module-actions">
              <button
                className="cybrez-button cybrez-button-primary"
                disabled={saveRoom.isPending}
              >
                {room ? "Save room" : "Add room"}
              </button>
              {room && (
                <button
                  type="button"
                  className="cybrez-button cybrez-button-secondary"
                  onClick={() => editRoom(null)}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
        {rooms.length === 0 && <p className="cybrez-muted">No rooms yet.</p>}
        <ul className="cybrez-module-list">
          {rooms.map((item) => (
            <li key={item.public_id}>
              <div>
                <strong>Room {item.number}</strong>
                <span className="cybrez-muted">{item.room_type_name}</span>
              </div>
              {canManage && (
                <div className="cybrez-module-actions">
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-secondary"
                    onClick={() => editRoom(item)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-danger"
                    onClick={() => {
                      if (window.confirm(`Delete room ${item.number}?`)) {
                        removeRoom.mutate(item.public_id);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="cybrez-card cybrez-module-panel">
        <h2>Room types</h2>
        {canManage && (
          <form
            className="cybrez-module-form cybrez-module-panel"
            style={{ padding: 0 }}
            onSubmit={(event) => {
              event.preventDefault();
              saveType.mutate(undefined, { onSuccess: () => editType(null) });
            }}
          >
            <Field label="Name, for example Double">
              <input
                className="cybrez-input"
                value={typeName}
                onChange={(event) => setTypeName(event.target.value)}
                maxLength={80}
                required
              />
            </Field>
            <Field label="Most guests">
              <input
                className="cybrez-input"
                type="number"
                min={1}
                max={50}
                value={capacity}
                onChange={(event) => setCapacity(Number(event.target.value))}
                required
              />
            </Field>
            <PriceField currency={currency} value={price} onChange={setPrice} />
            <ErrorNote message={saveType.message ?? removeType.message} />
            <div className="cybrez-module-actions">
              <button
                className="cybrez-button cybrez-button-primary"
                disabled={saveType.isPending}
              >
                {type ? "Save type" : "Add type"}
              </button>
              {type && (
                <button
                  type="button"
                  className="cybrez-button cybrez-button-secondary"
                  onClick={() => editType(null)}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
        {types.data?.length === 0 && (
          <p className="cybrez-muted">No room types yet.</p>
        )}
        <ul className="cybrez-module-list">
          {types.data?.map((item) => (
            <li key={item.public_id}>
              <div>
                <strong>{item.name}</strong>
                <span className="cybrez-muted">
                  Up to {item.capacity} guests
                  {item.nightly_price > 0 &&
                    ` · ${formatMoney(item.nightly_price, currency)} a night`}
                </span>
              </div>
              {canManage && (
                <div className="cybrez-module-actions">
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-secondary"
                    onClick={() => editType(item)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-danger"
                    onClick={() => {
                      if (window.confirm(`Delete ${item.name}?`)) {
                        removeType.mutate(item.public_id);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
