import type { DeliveryStatus } from "./api";

export const STATUSES: Record<
  DeliveryStatus,
  { label: string; tone: "neutral" | "info" | "warning" | "success" | "danger" }
> = {
  pending: { label: "Pending", tone: "neutral" },
  assigned: { label: "Assigned", tone: "info" },
  picked_up: { label: "Picked up", tone: "warning" },
  in_transit: { label: "In transit", tone: "warning" },
  delivered: { label: "Delivered", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
};
