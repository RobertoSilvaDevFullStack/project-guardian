export { User, type UserWithPassword } from './entities/user.entity';
export { Workspace } from './entities/workspace.entity';
export { Project } from './entities/project.entity';
export { BuildRun, type BuildLogs, type BuildRunStatus } from './entities/build.entity';
export {
  GitOperationRun,
  type GitOperationKind,
  type GitOperationRunStatus,
} from './entities/git.entity';
export {
  AuditLog,
  type AuditActionKind,
  type AuditActor,
  type AuditResultKind,
} from './entities/audit-log.entity';
export {
  AiProvider,
  ProjectAgent,
  ProjectAgentRun,
  type AgentRunStatusKind,
  type AgentRunTriggerKind,
  type AiProviderKind,
} from './entities/agent.entity';
export {
  ProjectDependency,
  DependencyScanRun,
  DependencyUpdateRun,
  type DependencyKind,
  type DependencyUpdateStatus,
} from './entities/dependency.entity';
export {
  USER_REPOSITORY,
  type CreateUserData,
  type PaginatedUsers,
  type UpdateUserData,
  type UserRepository,
} from './repositories/user.repository';
export {
  WORKSPACE_REPOSITORY,
  type CreateWorkspaceData,
  type PaginatedWorkspaces,
  type UpdateWorkspaceData,
  type WorkspaceRepository,
} from './repositories/workspace.repository';
export {
  PROJECT_REPOSITORY,
  type CreateProjectData,
  type ListProjectsFilter,
  type PaginatedProjects,
  type UpdateProjectData,
  type ProjectRepository,
} from './repositories/project.repository';
export {
  DEPENDENCY_REPOSITORY,
  type CreateDependencyUpdateRunInput,
  type DependencyRepository,
  type ListDependencyHistoryFilter,
  type PaginatedDependencyUpdates,
  type SaveDependencyScanInput,
} from './repositories/dependency.repository';
export {
  BUILD_REPOSITORY,
  type BuildRepository,
  type CreateBuildRunInput,
  type ListBuildHistoryFilter,
  type PaginatedBuildRuns,
} from './repositories/build.repository';
export {
  GIT_REPOSITORY,
  type CreateGitOperationRunInput,
  type GitRepository,
  type ListGitHistoryFilter,
  type PaginatedGitOperations,
} from './repositories/git.repository';
export {
  AUDIT_LOG_REPOSITORY,
  type AuditLogRepository,
  type CreateAuditLogInput,
  type ListAuditLogsFilter,
  type PaginatedAuditLogs,
} from './repositories/audit-log.repository';
export {
  AGENT_REPOSITORY,
  type AgentRepository,
  type CreateAgentData,
  type ListAgentsFilter,
  type PaginatedAgents,
  type UpdateAgentData,
} from './repositories/agent.repository';
export {
  AGENT_RUN_REPOSITORY,
  type AgentRunRepository,
  type CreateAgentRunInput,
  type ListAgentRunsFilter,
  type PaginatedAgentRuns,
} from './repositories/agent-run.repository';
export {
  REFRESH_TOKEN_REPOSITORY,
  type RefreshTokenRecord,
  type RefreshTokenRepository,
} from './repositories/refresh-token.repository';
export { PASSWORD_HASHER, type PasswordHasher } from './services/password-hasher.interface';
export {
  TOKEN_SERVICE,
  type JwtPayload,
  type TokenPair,
  type TokenService,
} from './services/token.service.interface';
export {
  DASHBOARD_REPOSITORY,
  type DashboardActivityItem,
  type GlobalDashboardStats,
  type ProjectDashboardStats,
  type DashboardRepository,
} from './repositories/dashboard.repository';
export {
  AI_PROVIDER_SERVICE,
  type AgentExecutionInput,
  type AgentExecutionResult,
  type AiProviderService,
} from './services/ai-provider.service.interface';
export { slugify } from './services/slug.util';
