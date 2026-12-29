import api from "@/lib/axios";

export type RestaurantOrderStatus =
  | "new"
  | "cooking"
  | "ready"
  | "served"
  | "cancelled";

export interface OrderLine {
  name: string;
  price: number;
  quantity: number;
}

export interface RestaurantSettings {
  is_open: boolean;
  currency: string;
  payment_note: string | null;
  connected_hotels: { organization_id: string; name: string }[];
  can_manage: boolean;
  can_cook: boolean;
  can_disconnect: boolean;
}

export interface MenuItemInput {
  section: string;
  name: string;
  description: string | null;
  price: number;
}

export interface MenuItem extends MenuItemInput {
  public_id: string;
  is_available: boolean;
}

export interface RestaurantTable {
  public_id: string;
  name: string;
  token: string;
}

export interface RestaurantOrder {
  public_id: string;
  number: number;
  place: string;
  guest_name: string | null;
  note: string | null;
  status: RestaurantOrderStatus;
  total: number;
  on_room_bill: boolean;
  is_paid: boolean;
  created_at: string;
  lines: OrderLine[];
}

export interface RestaurantReport {
  orders: number;
  cancelled: number;
  total: number;
  paid: number;
  on_room_bills: number;
  unpaid: number;
  items: { name: string; quantity: number; total: number }[];
}

/** Every request of the people who work in one restaurant. */
export function restaurantApi(organizationId: string) {
  const base = `/organizations/${organizationId}/restaurant`;
  return {
    settings: async () => (await api.get<RestaurantSettings>(base)).data,
    saveSettings: (data: {
      is_open: boolean;
      currency: string;
      payment_note: string | null;
    }) => api.put(base, data),
    disconnectHotel: (id: string) => api.delete(`${base}/hotels/${id}`),

    menu: async () => (await api.get<MenuItem[]>(`${base}/menu`)).data,
    saveItem: (id: string | null, data: MenuItemInput) =>
      id ? api.put(`${base}/menu/${id}`, data) : api.post(`${base}/menu`, data),
    setAvailable: (id: string, available: boolean) =>
      api.patch(`${base}/menu/${id}/available`, { is_available: available }),
    deleteItem: (id: string) => api.delete(`${base}/menu/${id}`),

    tables: async () => (await api.get<RestaurantTable[]>(`${base}/tables`)).data,
    addTables: (names: string[]) => api.post(`${base}/tables`, { names }),
    renameTable: (id: string, name: string) =>
      api.put(`${base}/tables/${id}`, { name }),
    newCode: (id: string) => api.post(`${base}/tables/${id}/new-code`),
    deleteTable: (id: string) => api.delete(`${base}/tables/${id}`),

    orders: async (view: "open" | "unpaid" | "day", day?: string) =>
      (
        await api.get<RestaurantOrder[]>(`${base}/orders`, {
          params: { view, day },
        })
      ).data,
    move: (id: string, status: RestaurantOrderStatus) =>
      api.patch(`${base}/orders/${id}`, { status }),
    setPaid: (id: string, paid: boolean) =>
      api.put(`${base}/orders/${id}/paid`, { paid }),
    report: async (start: string, end: string) =>
      (
        await api.get<RestaurantReport>(`${base}/report`, {
          params: { start, end },
        })
      ).data,
  };
}

/** Lists to reload after any change, because they affect each other. */
export const RESTAURANT_KEYS = [
  "restaurant-settings",
  "restaurant-menu",
  "restaurant-tables",
  "restaurant-orders",
  "restaurant-report",
  "organization-numbers",
  "setup-checklist",
];

export const ORDER_STATUS: Record<
  RestaurantOrderStatus,
  { label: string; tone: "info" | "warning" | "success" | "neutral" | "danger" }
> = {
  new: { label: "New", tone: "info" },
  cooking: { label: "Cooking", tone: "warning" },
  ready: { label: "Ready", tone: "success" },
  served: { label: "Served", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "danger" },
};
