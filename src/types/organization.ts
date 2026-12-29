export type OrganizationType =
  | "general"
  | "school"
  | "hotel"
  | "restaurant"
  | "logistics";

export interface Organization {
  public_id: string;
  owner_id: string;
  slug: string;
  name: string;
  organization_type: OrganizationType;
  /** Only for schools: university or college, or primary or secondary. */
  school_level?: "higher" | "basic" | null;
  description: string | null;
  logo_url: string | null;
  is_directory_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateOrganizationRequest {
  name: string;
  organization_type?: OrganizationType;
  description?: string;
  logo_url?: string | null;
  is_directory_visible?: boolean;
}

export interface UpdateOrganizationRequest {
  school_level?: "higher" | "basic" | null;
  name?: string;
  organization_type?: OrganizationType;
  description?: string;
  logo_url?: string | null;
  is_directory_visible?: boolean;
}