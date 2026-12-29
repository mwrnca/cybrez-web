import type { OrganizationType } from "@/types/organization";

/** The extra page each kind of organization has. */
export const MODULES: Partial<
  Record<OrganizationType, { path: string; label: string; description: string }>
> = {
  school: {
    path: "school",
    label: "School",
    description: "Timetable, courses, events and assignments.",
  },
  hotel: {
    path: "hotel",
    label: "Hotel",
    description: "Bookings, housekeeping and guest orders.",
  },
  restaurant: {
    path: "restaurant",
    label: "Restaurant",
    description: "Kitchen, orders, menu and QR codes.",
  },
  logistics: {
    path: "logistics",
    label: "Logistics",
    description: "Deliveries, drivers and vehicles.",
  },
};
