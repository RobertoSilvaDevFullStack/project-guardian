export { User, type UserWithPassword } from './entities/user.entity';
export { Workspace } from './entities/workspace.entity';
export { Project } from './entities/project.entity';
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
export { slugify } from './services/slug.util';
