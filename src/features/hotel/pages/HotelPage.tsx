import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { ErrorNote, ModuleHeader, Tabs } from "@/components/module";
import PageState from "@/components/PageState";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";
import { formatUserFacingError } from "@/utils/errorUtils";

import { hotelApi } from "../api";
import BookingsTab from "../components/BookingsTab";
import GuestsTab from "../components/GuestsTab";
import HousekeepingTab from "../components/HousekeepingTab";
import OrdersTab from "../components/OrdersTab";
import RoomsTab from "../components/RoomsTab";
import { useGuestSettings } from "../hooks";

const TABS = [
  { key: "bookings", label: "Bookings" },
  { key: "housekeeping", label: "Housekeeping" },
  { key: "orders", label: "Guest orders" },
  { key: "rooms", label: "Rooms" },
  { key: "guests", label: "Guest links" },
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
  const guests = useGuestSettings(
    organizationId,
    organization?.organization_type === "hotel",
  );
  const currency = guests.data?.currency ?? "";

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
        <ModuleHeader
          badge="Hotel"
          title={organization?.name}
          action={
            guests.data?.restaurant?.is_own && (
              <Link
                className="cybrez-button cybrez-button-secondary"
                to={`/organizations/${organizationId}/restaurant`}
              >
                Restaurant and kitchen
              </Link>
            )
          }
        >
          Bookings, housekeeping and guest orders.
        </ModuleHeader>
        <Tabs label="Hotel" tabs={[...TABS]} active={tab} onChange={setTab} />
        <ErrorNote
          message={
            rooms.error || guests.error
              ? formatUserFacingError(rooms.error ?? guests.error)
              : null
          }
        />
        {tab === "bookings" && rooms.isSuccess && (
          <BookingsTab
            {...shared}
            currency={currency}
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
            currency={currency}
          />
        )}
        {tab === "guests" && guests.data && (
          <GuestsTab
            organizationId={organizationId}
            settings={guests.data}
            canManage={can("manager")}
            canConnect={can("admin")}
          />
        )}
      </div>
    </PageState>
  );
}
