import api from "@/lib/axios";
import type { BookingStatus, Bill, OrderCategory, OrderStatus } from "@/features/hotel/api";
import type { OrderLine, RestaurantOrderStatus } from "@/features/restaurant/api";

export interface GuestMenuItem {
  public_id: string;
  name: string;
  description: string | null;
  price: number;
  is_available: boolean;
}

export interface GuestMenu {
  restaurant_name: string;
  is_open: boolean;
  currency: string;
  payment_note: string | null;
  sections: { name: string; items: GuestMenuItem[] }[];
}

export interface GuestOrder {
  token: string;
  number: number;
  restaurant_name: string;
  place: string;
  status: RestaurantOrderStatus;
  note: string | null;
  total: number;
  currency: string;
  on_room_bill: boolean;
  is_paid: boolean;
  payment_note: string | null;
  created_at: string;
  lines: OrderLine[];
}

export interface GuestOrderInput {
  request_key: string;
  lines: { item_id: string; quantity: number }[];
  expected_total: number;
  guest_name: string | null;
  note: string | null;
}

export interface Stay {
  hotel_name: string;
  guest_name: string;
  room_number: string;
  room_type: string;
  check_in: string;
  check_out: string;
  guests: number;
  status: BookingStatus;
  self_check_in: boolean;
  check_in_problem: string | null;
  check_out_problem: string | null;
  arrival_note: string | null;
  payment_note: string | null;
  currency: string;
  bill: Bill;
  restaurant: { name: string; is_open: boolean } | null;
  orders: GuestOrder[];
  requests: {
    category: OrderCategory;
    details: string;
    status: OrderStatus;
    created_at: string;
  }[];
}

export interface HotelDoor {
  hotel_name: string;
  description: string | null;
  currency: string;
  online_booking: boolean;
  room_types: {
    public_id: string;
    name: string;
    description: string | null;
    capacity: number;
    nightly_price: number;
  }[];
}

export interface OnlineBooking {
  room_type_id: string;
  guest_name: string;
  guest_phone: string;
  guests: number;
  check_in: string;
  check_out: string;
  notes: string | null;
}

/** Requests without an account. The token is the secret part of the link. */
export const guestApi = {
  table: async (token: string) =>
    (await api.get<GuestMenu & { table_name: string }>(`/guest/tables/${token}`))
      .data,
  orderAtTable: async (token: string, data: GuestOrderInput) =>
    (await api.post<GuestOrder>(`/guest/tables/${token}/orders`, data)).data,

  order: async (token: string) =>
    (await api.get<GuestOrder>(`/guest/orders/${token}`)).data,
  cancelOrder: async (token: string) =>
    (await api.post<GuestOrder>(`/guest/orders/${token}/cancel`)).data,

  stay: async (token: string) =>
    (await api.get<Stay>(`/guest/stays/${token}`)).data,
  stayAction: async (token: string, action: "check-in" | "check-out" | "cancel") =>
    (await api.post<Stay>(`/guest/stays/${token}/${action}`)).data,
  stayMenu: async (token: string) =>
    (
      await api.get<GuestMenu & { tables: { public_id: string; name: string }[] }>(
        `/guest/stays/${token}/menu`,
      )
    ).data,
  orderDuringStay: async (
    token: string,
    data: GuestOrderInput & { table_id: string | null },
  ) => (await api.post<GuestOrder>(`/guest/stays/${token}/orders`, data)).data,
  ask: async (
    token: string,
    data: { category: OrderCategory; details: string },
  ) => (await api.post<Stay>(`/guest/stays/${token}/requests`, data)).data,

  hotel: async (token: string, dates: { check_in: string; check_out: string }) =>
    (await api.get<HotelDoor>(`/guest/hotels/${token}`, { params: dates })).data,
  book: async (token: string, data: OnlineBooking) =>
    (await api.post<{ token: string }>(`/guest/hotels/${token}/bookings`, data))
      .data,
};
