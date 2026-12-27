import api from "@/lib/axios";
import { MULTIPART } from "@/utils/files";

export type DeliveryStatus =
  | "pending"
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "failed";

export interface Vehicle {
  public_id: string;
  name: string;
  plate: string;
  is_active: boolean;
}

export interface Driver {
  user_id: string;
  full_name: string;
}

export interface DeliveryInput {
  title: string;
  pickup_address: string;
  dropoff_address: string;
  recipient_name: string;
  recipient_phone: string | null;
  route_notes: string | null;
  scheduled_start: string;
  scheduled_end: string;
}

export interface Delivery extends DeliveryInput {
  public_id: string;
  status: DeliveryStatus;
  driver_id: string | null;
  driver_name: string | null;
  vehicle_public_id: string | null;
  vehicle_name: string | null;
  failure_reason: string | null;
  received_by: string | null;
  picked_up_at: string | null;
  finished_at: string | null;
}

export interface DeliveryNote {
  public_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

export const PAGE_SIZE = 50;

/** Every request for one logistics organization. */
export function logisticsApi(organizationId: string) {
  const base = `/organizations/${organizationId}/logistics`;
  const one = (id: string) => `${base}/deliveries/${id}`;
  return {
    vehicles: async () => (await api.get<Vehicle[]>(`${base}/vehicles`)).data,
    saveVehicle: (
      id: string | null,
      data: { name: string; plate: string; is_active: boolean },
    ) =>
      id ? api.put(`${base}/vehicles/${id}`, data) : api.post(`${base}/vehicles`, data),
    deleteVehicle: (id: string) => api.delete(`${base}/vehicles/${id}`),

    drivers: async () => (await api.get<Driver[]>(`${base}/drivers`)).data,
    addDriver: (userId: string) => api.post(`${base}/drivers`, { user_id: userId }),
    removeDriver: (userId: string) => api.delete(`${base}/drivers/${userId}`),

    deliveries: async (status: DeliveryStatus | "", offset: number) =>
      (
        await api.get<Delivery[]>(`${base}/deliveries`, {
          params: { status: status || undefined, limit: PAGE_SIZE, offset },
        })
      ).data,
    myDeliveries: async (dayStart: string, dayEnd: string) =>
      (
        await api.get<Delivery[]>(`${base}/my-deliveries`, {
          params: { day_start: dayStart, day_end: dayEnd },
        })
      ).data,
    saveDelivery: (id: string | null, data: DeliveryInput) =>
      id ? api.put(one(id), data) : api.post(`${base}/deliveries`, data),
    deleteDelivery: (id: string) => api.delete(one(id)),
    assign: (id: string, driverId: string, vehicleId: string) =>
      api.post(`${one(id)}/assign`, {
        driver_id: driverId,
        vehicle_id: vehicleId,
      }),
    setStatus: (
      id: string,
      status: "pending" | "picked_up" | "in_transit" | "failed",
      reason?: string,
    ) => api.patch(`${one(id)}/status`, { status, reason }),
    sendProof: (id: string, receivedBy: string, photo: File) => {
      const form = new FormData();
      form.append("received_by", receivedBy);
      form.append("photo", photo);
      return api.post(`${one(id)}/proof`, form, MULTIPART);
    },
    proofPhoto: async (id: string) =>
      (await api.get<Blob>(`${one(id)}/proof`, { responseType: "blob" })).data,

    notes: async (id: string) =>
      (await api.get<DeliveryNote[]>(`${one(id)}/notes`)).data,
    addNote: (id: string, body: string) => api.post(`${one(id)}/notes`, { body }),
  };
}

/** Lists to reload after any change, because they affect each other. */
export const LOGISTICS_KEYS = [
  "logistics-vehicles",
  "logistics-drivers",
  "logistics-deliveries",
  "logistics-mine",
  "organization-numbers",
];
