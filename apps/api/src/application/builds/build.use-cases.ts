import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PackageManager } from '@guardian/shared';
import { createBuildRunnerService } from '@guardian/build';
import type { PackageManagerKind } from '@guardian/scanner';
import {
  BUILD_REPOSITORY,
  BuildRepository,
  PROJECT_REPOSITORY,
  ProjectRepository,
} from '../../domain';
import type { BuildLogs, BuildRun } from '../../domain/entities/build.entity';
import type { AuditActor } from '../../domain/entities/audit-log.entity';
import { RecordAuditLogUseCase } from '../audit/audit-log.use-cases';

export interface RunBuildInput {
  projectId: string;
  autoCommit?: boolean;
  autoPush?: boolean;
  actor?: AuditActor;
}

function mapPackageManagerToKind(packageManager: PackageManager | null): PackageManagerKind {
  switch (packageManager) {
    case PackageManager.PNPM:
      return 'pnpm';
    case PackageManager.NPM:
      return 'npm';
    case PackageManager.YARN:
      return 'yarn';
    default:
      return 'unknown';
  }
}

@Injectable()
export class RunBuildUseCase {
  private readonly buildRunner = createBuildRunnerService();

  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(BUILD_REPOSITORY) private readonly buildRepository: BuildRepository,
    private readonly recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {}

  async execute(input: RunBuildInput): Promise<{
    build: BuildRun;
    autoCommitRequested: boolean;
    autoPushRequested: boolean;
  }> {
    const project = await this.projectRepository.findById(input.projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    let buildResult;

    try {
      buildResult = await this.buildRunner.run(project.localPath, {
        packageManager: mapPackageManagerToKind(project.packageManager),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Build execution failed';

      if (message.includes('not found')) {
        throw new BadRequestException(message);
      }

      throw error;
    }

    const build = await this.buildRepository.create({
      projectId: input.projectId,
      status: buildResult.success ? 'success' : 'failed',
      packageManager: project.packageManager,
      command: buildResult.command,
      scriptName: buildResult.scriptName,
      stdout: buildResult.stdout || null,
      stderr: buildResult.stderr || null,
      exitCode: buildResult.exitCode,
      startedAt: buildResult.startedAt,
      completedAt: buildResult.completedAt,
      durationMs: buildResult.durationMs,
    });

    if (input.actor) {
      await this.recordAuditLogUseCase.execute({
        userId: input.actor.userId,
        projectId: input.projectId,
        action: 'build_executed',
        result: build.status,
        ipAddress: input.actor.ipAddress,
        message: build.command,
        metadata: {
          buildId: build.id,
          exitCode: build.exitCode,
          durationMs: build.durationMs,
        },
      });
    }

    return {
      build,
      autoCommitRequested: Boolean(input.autoCommit),
      autoPushRequested: Boolean(input.autoPush),
    };
  }
}

export interface ListBuildHistoryInput {
  projectId: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class ListBuildHistoryUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(BUILD_REPOSITORY) private readonly buildRepository: BuildRepository,
  ) {}

  async execute(input: ListBuildHistoryInput) {
    const project = await this.projectRepository.findById(input.projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const page = input.page ?? 1;
    const limit = input.limit ?? 20;

    return this.buildRepository.listByProjectId({
      projectId: input.projectId,
      page,
      limit,
    });
  }
}

@Injectable()
export class GetBuildUseCase {
  constructor(@Inject(BUILD_REPOSITORY) private readonly buildRepository: BuildRepository) {}

  async execute(buildId: string): Promise<BuildRun> {
    const build = await this.buildRepository.findById(buildId);

    if (!build) {
      throw new NotFoundException('Build not found');
    }

    return build;
  }
}

@Injectable()
export class GetBuildLogsUseCase {
  constructor(@Inject(BUILD_REPOSITORY) private readonly buildRepository: BuildRepository) {}

  async execute(buildId: string): Promise<BuildLogs> {
    const build = await this.buildRepository.findById(buildId);

    if (!build) {
      throw new NotFoundException('Build not found');
    }

    return {
      stdout: build.stdout,
      stderr: build.stderr,
    };
  }
}
