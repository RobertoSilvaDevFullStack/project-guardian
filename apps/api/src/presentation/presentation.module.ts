import { Module } from '@nestjs/common';
import { ApplicationModule } from '../application/application.module';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';
import { BuildsModule } from './builds/builds.module';
import { DependenciesModule } from './dependencies/dependencies.module';
import { GitModule } from './git/git.module';
import { AuditModule } from './audit/audit.module';
import { AgentsModule } from './agents/agents.module';
import { ScannerModule } from './scanner/scanner.module';
import { AuthModule } from './auth/auth.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { HealthModule } from './health/health.module';
import { ProjectsModule } from './projects/projects.module';
import { UsersModule } from './users/users.module';
import { WorkspacesModule } from './workspaces/workspaces.module';

@Module({
  imports: [
    InfrastructureModule,
    ApplicationModule,
    HealthModule,
    AuthModule,
    UsersModule,
    WorkspacesModule,
    ProjectsModule,
    DashboardModule,
    ScannerModule,
    DependenciesModule,
    BuildsModule,
    GitModule,
    AuditModule,
    AgentsModule,
  ],
})
export class PresentationModule {}
