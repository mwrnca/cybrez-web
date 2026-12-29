import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import PageState from "@/components/PageState";
import { PrintSheet } from "@/components/module/QrLink";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";

import { restaurantApi } from "../api";

export default function TableCodesPage() {
  const organizationId = useParams().organizationId!;
  const { organization, isLoading, error } = useOrganizationPage(organizationId);
  const tables = useQuery({
    queryKey: ["restaurant-tables", organizationId],
    queryFn: restaurantApi(organizationId).tables,
  });
  return (
    <PageState
      loading={isLoading || tables.isLoading}
      error={error ?? tables.error ?? undefined}
    >
      <PrintSheet
        title={organization?.name ?? ""}
        codes={(tables.data ?? []).map((table) => ({
          path: `/t/${table.token}`,
          name: table.name,
          text: "Scan to see the menu and order",
        }))}
      />
    </PageState>
  );
}
