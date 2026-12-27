import api from "@/lib/axios";

export type RequestKind = "leave" | "purchase" | "other";
export type RequestBox = "mine" | "waiting" | "all";
export type RequestAction = "approve" | "reject" | "send-up" | "cancel";

export interface StaffRequest {
  public_id: string;
  kind: RequestKind;
  title: string;
  details: string | null;
  starts_on: string | null;
  ends_on: string | null;
  amount: string | null;
  status: "waiting" | "approved" | "rejected" | "cancelled";
  requester_id: string;
  requester_name: string;
  unit_name: string | null;
  /** Who should answer now. Empty when it is finished. */
  waiting_for: string[];
  can_decide: boolean;
  can_send_up: boolean;
  can_cancel: boolean;
  events: {
    action: string;
    actor_name: string;
    note: string | null;
    created_at: string;
  }[];
  created_at: string;
}

export interface RequestInput {
  kind: RequestKind;
  title: string;
  details: string | null;
  starts_on: string | null;
  ends_on: string | null;
  amount: string | null;
}

const base = (organizationId: string) =>
  `/organizations/${organizationId}/requests`;

export const getRequests = async (organizationId: string, box: RequestBox) =>
  (await api.get<StaffRequest[]>(base(organizationId), { params: { box } }))
    .data;

export const createRequest = async (
  organizationId: string,
  data: RequestInput,
) => (await api.post<StaffRequest>(base(organizationId), data)).data;

export const answerRequest = async (
  organizationId: string,
  id: string,
  action: RequestAction,
  note: string | null,
) =>
  (
    await api.post<StaffRequest>(`${base(organizationId)}/${id}/${action}`, {
      note,
    })
  ).data;
