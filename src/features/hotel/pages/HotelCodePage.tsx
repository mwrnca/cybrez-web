import { useParams } from "react-router-dom";

import PageState from "@/components/PageState";
import { PrintSheet } from "@/components/module/QrLink";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";

import { useGuestSettings } from "../hooks";

export default function HotelCodePage() {
  const organizationId = useParams().organizationId!;
  const { organization, isLoading, error } = useOrganizationPage(organizationId);
  const settings = useGuestSettings(organizationId);
  return (
    <PageState
      loading={isLoading || settings.isLoading}
      error={error ?? settings.error ?? undefined}
    >
      {settings.data && (
        <PrintSheet
          title={organization?.name ?? ""}
          codes={[
            {
              path: `/h/${settings.data.token}`,
              name: "Book a room",
              text: "Scan to choose a room and check in",
            },
          ]}
        />
      )}
    </PageState>
  );
}
