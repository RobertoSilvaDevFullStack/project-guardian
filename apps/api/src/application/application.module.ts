import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';
import { DiscoverProjectsUseCase } from './scanner/discover-projects.use-case';
import { RegisterDiscoveredProjectsUseCase } from './scanner/register-discovered-projects.use-case';
import {
  ListDependenciesUseCase,
  ListDependencyScanHistoryUseCase,
  ScanDependenciesUseCase,
} from './dependencies/dependency-scan.use-cases';
import {
  ListDependencyHistoryUseCase,
  UpdateDependenciesUseCase,
} from './dependencies/dependency-update.use-cases';
import {
  GetBuildLogsUseCase,
  GetBuildUseCase,
  ListBuildHistoryUseCase,
  RunBuildUseCase,
} from './builds/build.use-cases';
import {
  CommitGitUseCase,
  ListGitHistoryUseCase,
  PullGitUseCase,
  PushGitUseCase,
} from './git/git.use-cases';
import {
  GetAuditLogUseCase,
  ListAuditLogsUseCase,
  RecordAuditLogUseCase,
} from './audit/audit-log.use-cases';
import {
  CreateAgentUseCase,
  DeleteAgentUseCase,
  GetAgentUseCase,
  ListAgentsUseCase,
  UpdateAgentUseCase,
} from './agents/agent.use-cases';
import {
  GetAgentRunUseCase,
  ListAgentRunsUseCase,
  RunAgentUseCase,
} from './agents/agent-run.use-cases';
import { LoginUseCase } from './auth/login.use-case';
import { LogoutUseCase } from './auth/logout.use-case';
import { RefreshTokenUseCase } from './auth/refresh-token.use-case';
import {
  CreateProjectUseCase,
  DeleteProjectUseCase,
  GetProjectUseCase,
  ListProjectsUseCase,
  UpdateProjectUseCase,
} from './projects/project.use-cases';
import { GetDashboardUseCase, GetProjectDashboardUseCase } from './dashboard/dashboard.use-cases';
import { CreateUserUseCase } from './users/create-user.use-case';
import { GetUserUseCase, ListUsersUseCase } from './users/list-get-users.use-case';
import { DeleteUserUseCase, UpdateUserUseCase } from './users/update-delete-users.use-case';
import {
  CreateWorkspaceUseCase,
  DeleteWorkspaceUseCase,
  GetWorkspaceUseCase,
  ListWorkspacesUseCase,
  UpdateWorkspaceUseCase,
} from './workspaces/workspace.use-cases';

@Module({
  imports: [InfrastructureModule],
  providers: [
    LoginUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
    ListUsersUseCase,
    GetUserUseCase,
    CreateUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    ListWorkspacesUseCase,
    GetWorkspaceUseCase,
    CreateWorkspaceUseCase,
    UpdateWorkspaceUseCase,
    DeleteWorkspaceUseCase,
    GetDashboardUseCase,
    GetProjectDashboardUseCase,
    ListProjectsUseCase,
    GetProjectUseCase,
    CreateProjectUseCase,
    UpdateProjectUseCase,
    DeleteProjectUseCase,
    DiscoverProjectsUseCase,
    RegisterDiscoveredProjectsUseCase,
    ScanDependenciesUseCase,
    ListDependenciesUseCase,
    ListDependencyScanHistoryUseCase,
    UpdateDependenciesUseCase,
    ListDependencyHistoryUseCase,
    RunBuildUseCase,
    ListBuildHistoryUseCase,
    GetBuildUseCase,
    GetBuildLogsUseCase,
    PullGitUseCase,
    CommitGitUseCase,
    PushGitUseCase,
    ListGitHistoryUseCase,
    RecordAuditLogUseCase,
    ListAuditLogsUseCase,
    GetAuditLogUseCase,
    CreateAgentUseCase,
    ListAgentsUseCase,
    GetAgentUseCase,
    UpdateAgentUseCase,
    DeleteAgentUseCase,
    RunAgentUseCase,
    ListAgentRunsUseCase,
    GetAgentRunUseCase,
  ],
  exports: [
    LoginUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
    ListUsersUseCase,
    GetUserUseCase,
    CreateUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    ListWorkspacesUseCase,
    GetWorkspaceUseCase,
    CreateWorkspaceUseCase,
    UpdateWorkspaceUseCase,
    DeleteWorkspaceUseCase,
    GetDashboardUseCase,
    GetProjectDashboardUseCase,
    ListProjectsUseCase,
    GetProjectUseCase,
    CreateProjectUseCase,
    UpdateProjectUseCase,
    DeleteProjectUseCase,
    DiscoverProjectsUseCase,
    RegisterDiscoveredProjectsUseCase,
    ScanDependenciesUseCase,
    ListDependenciesUseCase,
    ListDependencyScanHistoryUseCase,
    UpdateDependenciesUseCase,
    ListDependencyHistoryUseCase,
    RunBuildUseCase,
    ListBuildHistoryUseCase,
    GetBuildUseCase,
    GetBuildLogsUseCase,
    PullGitUseCase,
    CommitGitUseCase,
    PushGitUseCase,
    ListGitHistoryUseCase,
    RecordAuditLogUseCase,
    ListAuditLogsUseCase,
    GetAuditLogUseCase,
    CreateAgentUseCase,
    ListAgentsUseCase,
    GetAgentUseCase,
    UpdateAgentUseCase,
    DeleteAgentUseCase,
    RunAgentUseCase,
    ListAgentRunsUseCase,
    GetAgentRunUseCase,
  ],
})
export class ApplicationModule {}
