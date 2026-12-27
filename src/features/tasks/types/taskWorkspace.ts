export interface WorkspaceOrganization {
  public_id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
}

export interface WorkspaceProject {
  public_id: string;
  name: string;
  description: string | null;
}

export interface WorkspaceUnit {
  public_id: string;
  name: string;
  description: string | null;
  parent_unit_id: string | null;
}

export interface WorkspacePerson {
  public_id: string;
  full_name: string;
}

export interface TaskWorkspace {
  task_public_id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  due_date: string | null;
  is_archived: boolean;

  project: WorkspaceProject;
  organization: WorkspaceOrganization;
  project_completed: boolean;
  workspace_blocks: Record<string, unknown>[] | null;

  organization_unit: WorkspaceUnit | null;
  organization_units: WorkspaceUnit[];

  assignee: WorkspacePerson | null;
  reviewer: WorkspacePerson | null;
  /** Who it goes to when it is handed in. */
  approvers: WorkspacePerson[];
  needs_approval: boolean;
  can_manage: boolean;
  can_approve: boolean;
  result: string | null;
  reviewer_feedback: string | null;

  tools: Record<string, unknown>[];
  activity: Record<string, unknown>[];
}