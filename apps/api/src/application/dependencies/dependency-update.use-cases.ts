import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PackageManager } from '@guardian/shared';
import { createDependencyUpdaterService } from '@guardian/dependencies';
import type { PackageManagerKind } from '@guardian/scanner';
import {
  DEPENDENCY_REPOSITORY,
  DependencyRepository,
  PROJECT_REPOSITORY,
  ProjectRepository,
} from '../../domain';
import { ScanDependenciesUseCase } from './dependency-scan.use-cases';
import type { AuditActor } from '../../domain/entities/audit-log.entity';
import { RecordAuditLogUseCase } from '../audit/audit-log.use-cases';

export interface UpdateDependenciesInput {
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
export class UpdateDependenciesUseCase {
  private readonly updater = createDependencyUpdaterService();

  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(DEPENDENCY_REPOSITORY) private readonly dependencyRepository: DependencyRepository,
    private readonly scanDependenciesUseCase: ScanDependenciesUseCase,
    private readonly recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {}

  async execute(input: UpdateDependenciesInput) {
    const project = await this.projectRepository.findById(input.projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const startedAt = new Date();
    const packageManagerKind = mapPackageManagerToKind(project.packageManager);
    const updateResult = await this.updater.update(project.localPath, packageManagerKind);

    const run = await this.dependencyRepository.createUpdateRun({
      projectId: input.projectId,
      status: updateResult.success ? 'success' : 'failed',
      packageManager: project.packageManager,
      command: updateResult.command,
      stdout: updateResult.stdout || null,
      stderr: updateResult.stderr || null,
      startedAt,
      completedAt: updateResult.completedAt,
    });

    if (updateResult.success) {
      await this.scanDependenciesUseCase.execute(input.projectId);
    }

    if (input.actor) {
      await this.recordAuditLogUseCase.execute({
        userId: input.actor.userId,
        projectId: input.projectId,
        action: 'dependency_update',
        result: run.status,
        ipAddress: input.actor.ipAddress,
        message: run.command,
        metadata: { runId: run.id },
      });
    }

    return {
      run,
      autoCommitRequested: Boolean(input.autoCommit),
      autoPushRequested: Boolean(input.autoPush),
    };
  }
}

export interface ListDependencyHistoryInput {
  projectId: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class ListDependencyHistoryUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(DEPENDENCY_REPOSITORY) private readonly dependencyRepository: DependencyRepository,
  ) {}

  async execute(input: ListDependencyHistoryInput) {
    const project = await this.projectRepository.findById(input.projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const page = input.page ?? 1;
    const limit = input.limit ?? 20;

    return this.dependencyRepository.listUpdateHistory({
      projectId: input.projectId,
      page,
      limit,
    });
  }
}
