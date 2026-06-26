export interface DashboardActivityItem {
  id: string;
  type: 'PROJECT_UPDATED' | 'PROJECT_CREATED' | 'WORKSPACE_CREATED';
  title: string;
  timestamp: Date;
}

export interface GlobalDashboardStats {
  projects: number;
  healthyProjects: number;
  failedProjects: number;
  workspaces: number;
  pendingDependencies: number;
  activeAgents: number;
  lastScan: string | null;
  recentActivity: DashboardActivityItem[];
}

export interface ProjectDashboardStats {
  projectId: string;
  name: string;
  slug: string;
  isActive: boolean;
  workspaceId: string;
  workspaceName: string;
  lastScan: string | null;
  updatedAt: Date;
}

export interface DashboardRepository {
  getGlobalStats(): Promise<GlobalDashboardStats>;
  getProjectStats(projectId: string): Promise<ProjectDashboardStats | null>;
}

export const DASHBOARD_REPOSITORY = Symbol('DASHBOARD_REPOSITORY');
