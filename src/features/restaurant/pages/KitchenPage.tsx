import { Link, useParams } from "react-router-dom";

import PageState from "@/components/PageState";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";

import KitchenBoard from "../components/KitchenBoard";
import { useRestaurant } from "../hooks";

/** Only the orders, without the menu, for a screen on the kitchen wall. */
export default function KitchenPage() {
  const organizationId = useParams().organizationId!;
  const { organization, isLoading, error } = useOrganizationPage(organizationId);
  const restaurant = useRestaurant(organizationId);
  return (
    <PageState
      loading={isLoading || restaurant.isLoading}
      error={error ?? (restaurant.data ? undefined : restaurant.error)}
    >
      <main className="cybrez-kitchen-screen cybrez-module">
        <div className="cybrez-module-row">
          <h1>{organization?.name}</h1>
          <Link
            className="cybrez-button cybrez-button-ghost"
            to={`/organizations/${organizationId}/restaurant`}
          >
            Close
          </Link>
        </div>
        <KitchenBoard
          organizationId={organizationId}
          canCook={!!restaurant.data?.can_cook}
        />
      </main>
    </PageState>
  );
}
