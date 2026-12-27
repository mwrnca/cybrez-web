import api from "@/lib/axios";
import ENDPOINTS from "@/api/endpoints";

import type {
  Invitation,
  CreateInvitationRequest,
  InvitationPreview,
} from "../types/invitation";

export async function getInvitations(
  organizationId: string
) {
  const response = await api.get<Invitation[]>(
    ENDPOINTS.invitations.list(
      organizationId
    )
  );

  return response.data;
}

export async function createInvitation(
  organizationId: string,
  data: CreateInvitationRequest
) {
  const response = await api.post<Invitation>(
    ENDPOINTS.invitations.create(
      organizationId
    ),
    data
  );

  return response.data;
}

export async function acceptInvitation(
  token: string
) {
  // `placed` is false when the department could not be given.
  const response = await api.post<Invitation & { placed: boolean }>(
    ENDPOINTS.invitations.accept(token)
  );

  return response.data;
}

export async function getInvitationPreview(token: string) {
  const response = await api.get<InvitationPreview>(
    `/invitations/preview/${encodeURIComponent(token)}`
  );
  return response.data;
}

export async function getInvitationLink(invitationId: string) {
  const response = await api.get<{ acceptance_url: string }>(
    ENDPOINTS.invitations.link(invitationId)
  );
  return response.data;
}

export async function deleteInvitation(
  invitationId: string
) {
  await api.delete(
    ENDPOINTS.invitations.delete(
      invitationId
    )
  );
}

export async function resendInvitation(
  invitationId: string
) {
  const response = await api.post<Invitation>(
    ENDPOINTS.invitations.resend(
      invitationId
    )
  );

  return response.data;
}