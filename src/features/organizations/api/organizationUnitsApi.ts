import api from "@/lib/axios";

import type {
  SchoolLevel,
  SuggestedUnit,
  UnitFunction,
  UnitKind,
  UnitPosition,
} from "../structure";

export interface UnitLeader {
  user_id: string;
  full_name: string;
  job_title: string | null;
}

export interface OrganizationUnit {
  public_id: string;
  organization_id: string;
  parent_unit_id: string | null;
  name: string;
  description: string | null;
  kind: UnitKind;
  function: UnitFunction | null;
  head: UnitLeader | null;
  deputies: UnitLeader[];
  member_count: number;
  can_manage: boolean;
  can_appoint: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrganizationUnitMember {
  public_id: string;
  user_id: string;
  user_full_name: string;
  user_email: string;
  position: UnitPosition;
  job_title: string | null;
  is_main: boolean;
  created_at: string;
}

export interface OrganizationUnitPayload {
  name: string;
  kind: UnitKind;
  description: string | null;
  parent_unit_id: string | null;
  function?: UnitFunction | null;
}

/** What the signed-in person may do with departments here. */
export interface MyUnitAccess {
  is_admin: boolean;
  organization_wide: boolean;
  managed_unit_ids: string[];
  functions: string[];
  units: {
    unit_id: string;
    name: string;
    position: UnitPosition;
    job_title: string | null;
    is_main: boolean;
  }[];
}

export interface UnplacedMember {
  user_id: string;
  user_full_name: string;
  user_email: string;
  role: string;
}

export interface WorkItem {
  public_id: string;
  title: string;
  project_name: string;
  unit_name: string | null;
  assignee_name: string | null;
  status: string;
  priority: string;
  due_date: string | null;
  submitted_at: string | null;
}

export interface UnitWork {
  to_approve: WorkItem[];
  to_allocate: WorkItem[];
  late: WorkItem[];
  people: {
    user_id: string;
    full_name: string;
    job_title: string | null;
    open_tasks: number;
    late_tasks: number;
  }[];
}

const units = (organizationId: string) =>
  `/organizations/${organizationId}/units`;

export const getOrganizationUnits = async (organizationId: string) =>
  (await api.get<OrganizationUnit[]>(units(organizationId))).data;

export const getMyUnitAccess = async (organizationId: string) =>
  (await api.get<MyUnitAccess>(`${units(organizationId)}/me`)).data;

export const getUnplacedMembers = async (organizationId: string) =>
  (await api.get<UnplacedMember[]>(`${units(organizationId)}/unplaced`)).data;

export const getUnitWork = async (organizationId: string, unitId?: string) =>
  (
    await api.get<UnitWork>(`${units(organizationId)}/work`, {
      params: { unit_id: unitId },
    })
  ).data;

export const setUpOrganizationUnits = async (
  organizationId: string,
  data: { units: SuggestedUnit[]; school_level?: SchoolLevel | null },
) =>
  (await api.post<OrganizationUnit[]>(`${units(organizationId)}/setup`, data))
    .data;

export const saveOrganizationUnit = async (
  organizationId: string,
  unitId: string | null,
  data: OrganizationUnitPayload,
) =>
  unitId
    ? (
        await api.put<OrganizationUnit>(
          `${units(organizationId)}/${unitId}`,
          data,
        )
      ).data
    : (await api.post<OrganizationUnit>(units(organizationId), data)).data;

export const deleteOrganizationUnit = async (
  organizationId: string,
  unitId: string,
) => {
  await api.delete(`${units(organizationId)}/${unitId}`);
};

export const getOrganizationUnitMembers = async (
  organizationId: string,
  unitId: string,
) =>
  (
    await api.get<OrganizationUnitMember[]>(
      `${units(organizationId)}/${unitId}/members`,
    )
  ).data;

export const addOrganizationUnitMember = async (
  organizationId: string,
  unitId: string,
  data: { user_id: string; position: UnitPosition; job_title: string | null },
) =>
  (
    await api.post<OrganizationUnitMember>(
      `${units(organizationId)}/${unitId}/members`,
      data,
    )
  ).data;

export const updateOrganizationUnitMember = async (
  organizationId: string,
  unitId: string,
  userId: string,
  data: { position?: UnitPosition; job_title?: string | null; is_main?: true },
) =>
  (
    await api.patch<OrganizationUnitMember>(
      `${units(organizationId)}/${unitId}/members/${userId}`,
      data,
    )
  ).data;

export const removeOrganizationUnitMember = async (
  organizationId: string,
  unitId: string,
  userId: string,
) => {
  await api.delete(`${units(organizationId)}/${unitId}/members/${userId}`);
};

export const getOpenWork = async (organizationId: string, userId: string) =>
  (
    await api.get<WorkItem[]>(
      `/organizations/${organizationId}/members/${userId}/open-work`,
    )
  ).data;
