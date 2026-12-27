import type { UnitPosition } from "@/features/organizations/structure";

export interface Invitation {
  public_id: string;

  organization_id: string;

  email: string;

  role: string;

  unit_id: string | null;
  unit_name: string | null;
  position: UnitPosition;
  job_title: string | null;
  invited_by_name: string | null;

  accepted: boolean;

  expires_at: string;

  created_at: string;
}

export interface CreateInvitationRequest {
  email: string;

  role: string;

  unit_id?: string | null;
  position?: UnitPosition;
  job_title?: string | null;
}

/** What someone with the link may see before they sign in. */
export interface InvitationPreview {
  organization_name: string;
  unit_name: string | null;
  position: UnitPosition;
  job_title: string | null;
  role: string;
  invited_by_name: string | null;
  accepted: boolean;
  expired: boolean;
}