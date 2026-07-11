import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PackageManager } from '@guardian/shared';
import { createDependencyScannerService } from '@guardian/dependencies';
import type { PackageManagerKind } from '@guardian/scanner';
import {
  DEPENDENCY_REPOSITORY,
  DependencyRepository,
  PROJECT_REPOSITORY,
  ProjectRepository,
} from '../../domain';
import type { ProjectDependency, DependencyScanRun } from '../../domain/entities/dependency.entity';
import type { AuditActor } from '../../domain/entities/audit-log.entity';
import { RecordAuditLogUseCase } from '../audit/audit-log.use-cases';

export interface ScanDependenciesResult {
  scanRun: DependencyScanRun;
  dependencies: ProjectDependency[];
}

export interface ScanDependenciesInput {
  projectId: string;
  actor?: AuditActor;
}

function mapPackageManagerToKind(
  packageManager: PackageManager | null,
): PackageManagerKind | undefined {
  switch (packageManager) {
    case PackageManager.PNPM:
      return 'pnpm';
    case PackageManager.NPM:
      return 'npm';
    case PackageManager.YARN:
      return 'yarn';
    default:
      return undefined;
  }
}

@Injectable()
export class ScanDependenciesUseCase {
  private readonly scanner = createDependencyScannerService();

  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(DEPENDENCY_REPOSITORY) private readonly dependencyRepository: DependencyRepository,
    private readonly recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {}

  async execute(input: ScanDependenciesInput | string): Promise<ScanDependenciesResult> {
    const projectId = typeof input === 'string' ? input : input.projectId;
    const actor = typeof input === 'string' ? undefined : input.actor;
    const project = await this.projectRepository.findById(projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const scanResult = await this.scanner.scan(project.localPath, {
      packageManager: mapPackageManagerToKind(project.packageManager),
    });

    const scanRun = await this.dependencyRepository.saveScan({
      projectId,
      dependencies: scanResult.dependencies,
      scannedAt: scanResult.scannedAt,
      outdatedCount: scanResult.outdatedCount,
    });

    const dependencies = await this.dependencyRepository.findByProjectId(projectId);

    if (actor) {
      await this.recordAuditLogUseCase.execute({
        userId: actor.userId,
        projectId,
        action: 'dependency_scan',
        result: 'success',
        ipAddress: actor.ipAddress,
        metadata: {
          scanRunId: scanRun.id,
          totalCount: scanRun.totalCount,
          outdatedCount: scanRun.outdatedCount,
        },
      });
    }

    return { scanRun, dependencies };
  }
}

@Injectable()
export class ListDependenciesUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(DEPENDENCY_REPOSITORY) private readonly dependencyRepository: DependencyRepository,
  ) {}

  async execute(projectId: string): Promise<ProjectDependency[]> {
    const project = await this.projectRepository.findById(projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return this.dependencyRepository.findByProjectId(projectId);
  }
}

@Injectable()
export class ListDependencyScanHistoryUseCase {
  constructor(
    @Inject(DEPENDENCY_REPOSITORY) private readonly dependencyRepository: DependencyRepository,
  ) {}

  async execute(
    projectId: string,
  ): Promise<import('../../domain/entities/dependency.entity').DependencyScanRun[]> {
    return this.dependencyRepository.listScanHistory(projectId);
  }
}
