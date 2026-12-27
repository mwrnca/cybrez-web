import { useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, ModuleHeader, Tabs } from "@/components/module";
import PageState from "@/components/PageState";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";
import { formatUserFacingError } from "@/utils/errorUtils";

import { hotelApi } from "../api";
import BookingsTab from "../components/BookingsTab";
import HousekeepingTab from "../components/HousekeepingTab";
import OrdersTab from "../components/OrdersTab";
import RoomsTab from "../components/RoomsTab";

const TABS = [
  { key: "bookings", label: "Bookings" },
  { key: "housekeeping", label: "Housekeeping" },
  { key: "orders", label: "Guest orders" },
  { key: "rooms", label: "Rooms" },
] as const;

export default function HotelPage() {
  const organizationId = useParams().organizationId!;
  const { organization, can, isLoading, error } =
    useOrganizationPage(organizationId);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("bookings");
  const rooms = useQuery({
    queryKey: ["hotel-rooms", organizationId],
    queryFn: () => hotelApi(organizationId).rooms(),
    enabled: organization?.organization_type === "hotel",
  });

  if (organization && organization.organization_type !== "hotel") {
    return <Navigate to={`/organizations/${organizationId}`} replace />;
  }
  const shared = {
    organizationId,
    rooms: rooms.data ?? [],
    canEdit: can("employee"),
  };
  return (
    <PageState loading={isLoading || rooms.isLoading} error={error}>
      <div className="cybrez-page cybrez-module">
        <ModuleHeader badge="Hotel" title={organization?.name}>
          Bookings, housekeeping and guest orders.
        </ModuleHeader>
        <Tabs label="Hotel" tabs={[...TABS]} active={tab} onChange={setTab} />
        <ErrorNote
          message={rooms.error ? formatUserFacingError(rooms.error) : null}
        />
        {tab === "bookings" && rooms.isSuccess && (
          <BookingsTab
            {...shared}
            onAddRoom={can("manager") ? () => setTab("rooms") : undefined}
          />
        )}
        {tab === "housekeeping" && <HousekeepingTab {...shared} />}
        {tab === "orders" && (
          <OrdersTab
            organizationId={organizationId}
            canEdit={can("employee")}
          />
        )}
        {tab === "rooms" && (
          <RoomsTab
            organizationId={organizationId}
            rooms={shared.rooms}
            canManage={can("manager")}
          />
        )}
      </div>
    </PageState>
  );
}
