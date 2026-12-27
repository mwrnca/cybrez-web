import { useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";

import { ErrorNote, Field, ModuleHeader, Tabs } from "@/components/module";
import PageState from "@/components/PageState";
import { useMyUnits } from "@/features/organizations/hooks/useOrganizationUnits";
import { useOrganizationPage } from "@/hooks/useOrganizationPage";
import { formatUserFacingError } from "@/utils/errorUtils";

import {
  logisticsApi,
  PAGE_SIZE,
  type Delivery,
  type DeliveryStatus,
} from "../api";
import DeliveryCard from "../components/DeliveryCard";
import DeliveryForm from "../components/DeliveryForm";
import FleetTab from "../components/FleetTab";
import { STATUSES } from "../statuses";

type Tab = "mine" | "all" | "fleet";

export default function LogisticsPage() {
  const organizationId = useParams().organizationId!;
  const { organization, members, can, isLoading, error } =
    useOrganizationPage(organizationId);
  const isLogistics = organization?.organization_type === "logistics";
  const lead = useMyUnits(organizationId, isLogistics && can("viewer"));
  // The heads of Dispatch and Fleet run their own part of this page.
  const canManage = can("manager") || lead.runs("dispatch");
  const canManageFleet = can("manager") || lead.runs("fleet");
  const [chosen, setChosen] = useState<Tab | null>(null);
  const tab = chosen ?? (canManage ? "all" : "mine");
  const [status, setStatus] = useState<DeliveryStatus | "">("");
  const [offset, setOffset] = useState(0);
  const [form, setForm] = useState<{ delivery: Delivery | null } | null>(null);

  const api = logisticsApi(organizationId);
  const today = dayjs().format("YYYY-MM-DD");
  const mine = useQuery({
    queryKey: ["logistics-mine", organizationId, today],
    queryFn: () =>
      api.myDeliveries(
        dayjs(today).toISOString(),
        dayjs(today).add(1, "day").toISOString(),
      ),
    enabled: isLogistics && tab === "mine",
    refetchInterval: 60_000,
  });
  const all = useQuery({
    queryKey: ["logistics-deliveries", organizationId, status, offset],
    queryFn: () => api.deliveries(status, offset),
    enabled: isLogistics && tab === "all",
    placeholderData: keepPreviousData,
  });
  const vehicles = useQuery({
    queryKey: ["logistics-vehicles", organizationId],
    queryFn: api.vehicles,
    enabled: isLogistics,
  });
  const drivers = useQuery({
    queryKey: ["logistics-drivers", organizationId],
    queryFn: api.drivers,
    enabled: isLogistics,
  });

  if (organization && !isLogistics) {
    return <Navigate to={`/organizations/${organizationId}`} replace />;
  }
  const list = tab === "mine" ? mine : all;
  const failure = list.error ?? vehicles.error ?? drivers.error;

  return (
    <PageState loading={isLoading} error={error}>
      <div className="cybrez-page cybrez-module">
        <ModuleHeader badge="Logistics" title={organization?.name}>
          Deliveries, drivers and vehicles.
        </ModuleHeader>
        <Tabs<Tab>
          label="Logistics"
          tabs={[
            { key: "mine", label: "My deliveries today" },
            { key: "all", label: canManage ? "All deliveries" : "My history" },
            { key: "fleet", label: "Vehicles and drivers" },
          ]}
          active={tab}
          onChange={setChosen}
        />
        <ErrorNote message={failure ? formatUserFacingError(failure) : null} />

        {tab === "fleet" ? (
          <FleetTab
            organizationId={organizationId}
            vehicles={vehicles.data ?? []}
            drivers={drivers.data ?? []}
            members={members}
            canManage={canManageFleet}
          />
        ) : (
          <>
            {tab === "all" && (
              <div className="cybrez-module-row">
                <Field label="Status">
                  <select
                    className="cybrez-select"
                    value={status}
                    onChange={(event) => {
                      setStatus(event.target.value as DeliveryStatus | "");
                      setOffset(0);
                    }}
                  >
                    <option value="">All</option>
                    {Object.entries(STATUSES).map(([key, { label }]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Field>
                {canManage && (
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-primary"
                    onClick={() => setForm({ delivery: null })}
                  >
                    New delivery
                  </button>
                )}
              </div>
            )}
            {tab === "all" && form && (
              <DeliveryForm
                key={form.delivery?.public_id ?? "new"}
                organizationId={organizationId}
                delivery={form.delivery}
                onClose={() => setForm(null)}
              />
            )}
            {list.isLoading && <p className="cybrez-muted">Loading...</p>}
            {list.data?.length === 0 && (
              <p className="cybrez-muted">
                {tab === "mine"
                  ? "You have no deliveries today."
                  : "No deliveries here."}
              </p>
            )}
            <ul className="cybrez-module-list">
              {list.data?.map((delivery) => (
                <DeliveryCard
                  key={delivery.public_id}
                  organizationId={organizationId}
                  delivery={delivery}
                  canWork={can("employee")}
                  canManage={canManage}
                  drivers={drivers.data ?? []}
                  vehicles={vehicles.data ?? []}
                  onEdit={
                    tab === "all"
                      ? () => {
                          setForm({ delivery });
                          window.scrollTo({ top: 0 });
                        }
                      : undefined
                  }
                />
              ))}
            </ul>
            {tab === "all" && (
              <div className="cybrez-module-actions">
                {offset > 0 && (
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-secondary"
                    onClick={() => setOffset(offset - PAGE_SIZE)}
                  >
                    Newer
                  </button>
                )}
                {all.data?.length === PAGE_SIZE && (
                  <button
                    type="button"
                    className="cybrez-button cybrez-button-secondary"
                    onClick={() => setOffset(offset + PAGE_SIZE)}
                  >
                    Older
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </PageState>
  );
}
