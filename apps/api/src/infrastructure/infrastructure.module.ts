import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import {
  AGENT_REPOSITORY,
  AGENT_RUN_REPOSITORY,
  AUDIT_LOG_REPOSITORY,
  BUILD_REPOSITORY,
  DASHBOARD_REPOSITORY,
  DEPENDENCY_REPOSITORY,
  GIT_REPOSITORY,
  PROJECT_REPOSITORY,
  REFRESH_TOKEN_REPOSITORY,
  USER_REPOSITORY,
  WORKSPACE_REPOSITORY,
} from '../domain';
import { PASSWORD_HASHER } from '../domain/services/password-hasher.interface';
import { AI_PROVIDER_SERVICE } from '../domain/services/ai-provider.service.interface';
import { TOKEN_SERVICE } from '../domain/services/token.service.interface';
import { DefaultAiProviderService } from './ai/default-ai-provider.service';
import { Argon2PasswordHasher } from './auth/argon2-password.hasher';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { JwtStrategy } from './auth/jwt.strategy';
import { JwtTokenService } from './auth/jwt-token.service';
import { RolesGuard } from './auth/roles.guard';
import { ConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { PrismaAgentRepository } from './repositories/prisma-agent.repository';
import { PrismaAgentRunRepository } from './repositories/prisma-agent-run.repository';
import { PrismaAuditLogRepository } from './repositories/prisma-audit-log.repository';
import { PrismaBuildRepository } from './repositories/prisma-build.repository';
import { PrismaGitRepository } from './repositories/prisma-git.repository';
import { PrismaDependencyRepository } from './repositories/prisma-dependency.repository';
import { PrismaDashboardRepository } from './repositories/prisma-dashboard.repository';
import { PrismaRefreshTokenRepository } from './repositories/prisma-refresh-token.repository';
import { PrismaProjectRepository } from './repositories/prisma-project.repository';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { PrismaWorkspaceRepository } from './repositories/prisma-workspace.repository';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('jwt.secret');
        if (!secret) {
          throw new Error('JWT_SECRET is required');
        }

        return {
          secret,
          signOptions: {
            expiresIn: configService.get<string>('jwt.accessExpiresIn', '15m') as `${number}m`,
          },
        };
      },
    }),
  ],
  providers: [
    JwtStrategy,
    { provide: USER_REPOSITORY, useClass: PrismaUserRepository },
    { provide: WORKSPACE_REPOSITORY, useClass: PrismaWorkspaceRepository },
    { provide: PROJECT_REPOSITORY, useClass: PrismaProjectRepository },
    { provide: DEPENDENCY_REPOSITORY, useClass: PrismaDependencyRepository },
    { provide: BUILD_REPOSITORY, useClass: PrismaBuildRepository },
    { provide: GIT_REPOSITORY, useClass: PrismaGitRepository },
    { provide: AUDIT_LOG_REPOSITORY, useClass: PrismaAuditLogRepository },
    { provide: AGENT_REPOSITORY, useClass: PrismaAgentRepository },
    { provide: AGENT_RUN_REPOSITORY, useClass: PrismaAgentRunRepository },
    { provide: AI_PROVIDER_SERVICE, useClass: DefaultAiProviderService },
    { provide: DASHBOARD_REPOSITORY, useClass: PrismaDashboardRepository },
    { provide: REFRESH_TOKEN_REPOSITORY, useClass: PrismaRefreshTokenRepository },
    { provide: PASSWORD_HASHER, useClass: Argon2PasswordHasher },
    { provide: TOKEN_SERVICE, useClass: JwtTokenService },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  exports: [
    ConfigModule,
    DatabaseModule,
    USER_REPOSITORY,
    WORKSPACE_REPOSITORY,
    PROJECT_REPOSITORY,
    DEPENDENCY_REPOSITORY,
    BUILD_REPOSITORY,
    GIT_REPOSITORY,
    AUDIT_LOG_REPOSITORY,
    AGENT_REPOSITORY,
    AGENT_RUN_REPOSITORY,
    AI_PROVIDER_SERVICE,
    DASHBOARD_REPOSITORY,
    REFRESH_TOKEN_REPOSITORY,
    PASSWORD_HASHER,
    TOKEN_SERVICE,
    JwtModule,
  ],
})
export class InfrastructureModule {}
