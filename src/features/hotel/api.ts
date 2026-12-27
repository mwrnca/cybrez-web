import api from "@/lib/axios";

export type HousekeepingStatus = "clean" | "inspect" | "ready";
export type BookingStatus = "booked" | "checked_in" | "checked_out" | "cancelled";
export type OrderStatus = "new" | "in_progress" | "delivered" | "cancelled";
export type OrderCategory = "food" | "laundry" | "request";

export interface RoomType {
  public_id: string;
  name: string;
  description: string | null;
  capacity: number;
}

export interface Room {
  public_id: string;
  number: string;
  room_type_public_id: string;
  room_type_name: string;
  capacity: number;
  housekeeping_status: HousekeepingStatus;
  housekeeping_note: string | null;
  occupied: boolean;
}

export interface BookingInput {
  room_id: string;
  guest_name: string;
  guest_phone: string | null;
  guests: number;
  check_in: string;
  check_out: string;
  notes: string | null;
}

export interface Booking extends Omit<BookingInput, "room_id"> {
  public_id: string;
  room_public_id: string;
  room_number: string;
  status: BookingStatus;
}

export interface Order {
  public_id: string;
  booking_public_id: string;
  guest_name: string;
  room_number: string;
  category: OrderCategory;
  details: string;
  status: OrderStatus;
  created_at: string;
}

/** Every request for one hotel. */
export function hotelApi(organizationId: string) {
  const base = `/organizations/${organizationId}/hotel`;
  return {
    roomTypes: async () => (await api.get<RoomType[]>(`${base}/room-types`)).data,
    saveRoomType: async (
      id: string | null,
      data: { name: string; description: string | null; capacity: number },
    ) =>
      id
        ? api.put<RoomType>(`${base}/room-types/${id}`, data)
        : api.post<RoomType>(`${base}/room-types`, data),
    deleteRoomType: (id: string) => api.delete(`${base}/room-types/${id}`),

    rooms: async () => (await api.get<Room[]>(`${base}/rooms`)).data,
    saveRoom: async (
      id: string | null,
      data: { number: string; room_type_id: string },
    ) =>
      id ? api.put(`${base}/rooms/${id}`, data) : api.post(`${base}/rooms`, data),
    deleteRoom: (id: string) => api.delete(`${base}/rooms/${id}`),
    setHousekeeping: (id: string, status: HousekeepingStatus, note: string) =>
      api.patch(`${base}/rooms/${id}/housekeeping`, { status, note }),

    bookings: async (start: string, end: string) =>
      (await api.get<Booking[]>(`${base}/bookings`, { params: { start, end } }))
        .data,
    saveBooking: async (id: string | null, data: BookingInput) =>
      id
        ? api.put(`${base}/bookings/${id}`, data)
        : api.post(`${base}/bookings`, data),
    bookingAction: (id: string, action: "check-in" | "check-out" | "cancel") =>
      api.post(`${base}/bookings/${id}/${action}`),

    orders: async (openOnly: boolean) =>
      (
        await api.get<Order[]>(`${base}/orders`, {
          params: { open_only: openOnly },
        })
      ).data,
    createOrder: (data: {
      booking_id: string;
      category: OrderCategory;
      details: string;
    }) => api.post(`${base}/orders`, data),
    setOrderStatus: (id: string, status: OrderStatus) =>
      api.patch(`${base}/orders/${id}`, { status }),
  };
}

/** Lists to reload after any hotel change, because they affect each other. */
export const HOTEL_KEYS = [
  "hotel-rooms",
  "hotel-room-types",
  "hotel-bookings",
  "hotel-orders",
  "organization-numbers",
];
