import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { ModuleHeader, Tabs } from "@/components/module";
import PageState from "@/components/PageState";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";

import KitchenBoard from "../components/KitchenBoard";
import MenuTab from "../components/MenuTab";
import RecordsTab from "../components/RecordsTab";
import SettingsTab from "../components/SettingsTab";
import TablesTab from "../components/TablesTab";
import { useRestaurant } from "../hooks";

type TabKey = "kitchen" | "records" | "menu" | "tables" | "settings";

/** For a restaurant, and for a hotel with its own restaurant. */
export default function RestaurantPage() {
  const organizationId = useParams().organizationId!;
  const { organization, isLoading, error } = useOrganizationPage(organizationId);
  const [tab, setTab] = useState<TabKey>("kitchen");
  const restaurant = useRestaurant(organizationId);
  const settings = restaurant.data;
  const tabs: { key: TabKey; label: string }[] = [
    { key: "kitchen", label: "Kitchen" },
    { key: "records", label: "Orders and payments" },
    { key: "menu", label: "Menu" },
    ...(settings?.can_cook
      ? [{ key: "tables" as const, label: "Tables and QR codes" }]
      : []),
    ...(settings?.can_manage
      ? [{ key: "settings" as const, label: "Settings" }]
      : []),
  ];

  return (
    <PageState
      loading={isLoading || restaurant.isLoading}
      error={error ?? (settings ? undefined : restaurant.error)}
    >
      {settings && (
        <div className="cybrez-page cybrez-module">
          <ModuleHeader
            badge="Restaurant"
            title={organization?.name}
            action={
              <Link
                className="cybrez-button cybrez-button-secondary"
                to={`/organizations/${organizationId}/kitchen`}
              >
                Kitchen full screen
              </Link>
            }
          >
            {settings.is_open
              ? "Open. Guests order with the QR code on their table."
              : "Closed. Guests can read the menu, but not order."}
          </ModuleHeader>
          <Tabs label="Restaurant" tabs={tabs} active={tab} onChange={setTab} />
          {tab === "kitchen" && (
            <KitchenBoard
              organizationId={organizationId}
              canCook={settings.can_cook}
            />
          )}
          {tab === "records" && (
            <RecordsTab organizationId={organizationId} settings={settings} />
          )}
          {tab === "menu" && (
            <MenuTab organizationId={organizationId} settings={settings} />
          )}
          {tab === "tables" && (
            <TablesTab
              organizationId={organizationId}
              canManage={settings.can_manage}
            />
          )}
          {tab === "settings" && (
            <SettingsTab organizationId={organizationId} settings={settings} />
          )}
        </div>
      )}
    </PageState>
  );
}
