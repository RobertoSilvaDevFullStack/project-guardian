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
