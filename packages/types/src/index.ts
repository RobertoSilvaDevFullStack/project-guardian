import type { PackageManager, UserRole } from '@guardian/shared';

export interface HealthCheckResponse {
  status: 'ok' | 'error';
  timestamp: string;
  version: string;
  database: 'connected' | 'disconnected';
}

export interface UserEntity {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkspaceEntity {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectEntity {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  localPath: string;
  repositoryUrl: string | null;
  packageManager: PackageManager | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardActivityItem {
  id: string;
  type: 'PROJECT_UPDATED' | 'PROJECT_CREATED' | 'WORKSPACE_CREATED';
  title: string;
  timestamp: string;
}

export interface GlobalDashboardResponse {
  projects: number;
  healthyProjects: number;
  failedProjects: number;
  workspaces: number;
  pendingDependencies: number;
  activeAgents: number;
  lastScan: string | null;
  recentActivity: DashboardActivityItem[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface PaginatedWorkspacesResponse {
  data: WorkspaceEntity[];
  meta: PaginationMeta;
}

export interface PaginatedProjectsResponse {
  data: ProjectEntity[];
  meta: PaginationMeta;
}

export interface CreateWorkspaceInput {
  name: string;
  slug?: string;
  description?: string;
}

export interface ProjectAnalysis {
  framework: string;
  nodeVersion: string | null;
  packageManagerField: string | null;
}

export interface DiscoveredProject {
  rootPath: string;
  packageJsonPath: string;
  packageManager: string;
  packageJson: {
    name?: string;
    version?: string;
    private?: boolean;
    engines?: { node?: string };
    packageManager?: string;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  analysis: ProjectAnalysis;
}

export interface DiscoverProjectsResponse {
  projects: DiscoveredProject[];
  count: number;
}

export interface RegisterDiscoveredProjectsResponse {
  discovered: number;
  created: number;
  updated: number;
  projects: ProjectEntity[];
}

export interface RegisterDiscoveredProjectsInput {
  workspaceId: string;
  rootPath: string;
  maxDepth?: number;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export type AuditActionKind =
  | 'user_login'
  | 'user_logout'
  | 'project_registered'
  | 'dependency_scan'
  | 'dependency_update'
  | 'build_executed'
  | 'git_pull'
  | 'git_commit'
  | 'git_push'
  | 'workspace_created';

export type AuditResultKind = 'success' | 'failed';

export interface AuditLogEntity {
  id: string;
  userId: string | null;
  userEmail: string | null;
  projectId: string | null;
  projectName: string | null;
  action: AuditActionKind;
  result: AuditResultKind;
  ipAddress: string | null;
  message: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface PaginatedAuditLogsResponse {
  data: AuditLogEntity[];
  meta: PaginationMeta;
}

export interface ListAuditLogsParams {
  user?: string;
  project?: string;
  action?: AuditActionKind;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface AgentEntity {
  id: string;
  projectId: string;
  providerId: string;
  providerSlug: string;
  providerName: string;
  name: string;
  slug: string;
  description: string | null;
  systemPrompt: string;
  model: string | null;
  temperature: number | null;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAgentInput {
  projectId: string;
  providerId: string;
  name: string;
  slug?: string;
  description?: string;
  systemPrompt: string;
  model?: string;
  temperature?: number;
  isActive?: boolean;
  isDefault?: boolean;
}

export interface UpdateAgentInput {
  name?: string;
  slug?: string;
  description?: string | null;
  systemPrompt?: string;
  providerId?: string;
  model?: string | null;
  temperature?: number | null;
  isActive?: boolean;
  isDefault?: boolean;
}

export interface PaginatedAgentsResponse {
  data: AgentEntity[];
  meta: PaginationMeta;
}

export type AgentRunStatusKind = 'success' | 'failed' | 'cancelled' | 'running';

export type AgentRunTriggerKind =
  | 'manual'
  | 'cron'
  | 'build_failed'
  | 'scan_completed'
  | 'dependency_update';

export interface AgentRunEntity {
  id: string;
  agentId: string;
  agentName: string;
  status: AgentRunStatusKind;
  triggerType: AgentRunTriggerKind;
  input: string | null;
  output: string | null;
  startedAt: string;
  finishedAt: string | null;
  durationMs: number | null;
  createdAt: string;
}

export interface RunAgentInput {
  input?: string;
  triggerType?: AgentRunTriggerKind;
}

export interface PaginatedAgentRunsResponse {
  data: AgentRunEntity[];
  meta: PaginationMeta;
}
