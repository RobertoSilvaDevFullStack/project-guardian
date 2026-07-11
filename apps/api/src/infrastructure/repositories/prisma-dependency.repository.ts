import { Injectable } from '@nestjs/common';
import {
  DependencyType,
  DependencyUpdateStatus,
  PackageManager as PrismaPackageManager,
} from '@prisma/client';
import {
  DependencyRepository,
  type CreateDependencyUpdateRunInput,
  type ListDependencyHistoryFilter,
  type SaveDependencyScanInput,
} from '../../domain/repositories/dependency.repository';
import {
  DependencyScanRun,
  DependencyUpdateRun,
  ProjectDependency,
  type DependencyKind,
} from '../../domain/entities/dependency.entity';
import { PrismaService } from '../database/prisma.service';

function mapDependencyType(type: DependencyType): DependencyKind {
  return type === DependencyType.DEVELOPMENT ? 'development' : 'production';
}

function toProjectDependency(record: {
  id: string;
  projectId: string;
  name: string;
  declaredVersion: string;
  currentVersion: string | null;
  wantedVersion: string | null;
  latestVersion: string | null;
  type: DependencyType;
  isOutdated: boolean;
  scannedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}): ProjectDependency {
  return new ProjectDependency(
    record.id,
    record.projectId,
    record.name,
    record.declaredVersion,
    record.currentVersion,
    record.wantedVersion,
    record.latestVersion,
    mapDependencyType(record.type),
    record.isOutdated,
    record.scannedAt,
    record.createdAt,
    record.updatedAt,
  );
}

function toDependencyScanRun(record: {
  id: string;
  projectId: string;
  totalCount: number;
  outdatedCount: number;
  scannedAt: Date;
  createdAt: Date;
}): DependencyScanRun {
  return new DependencyScanRun(
    record.id,
    record.projectId,
    record.totalCount,
    record.outdatedCount,
    record.scannedAt,
    record.createdAt,
  );
}

function toDependencyUpdateRun(record: {
  id: string;
  projectId: string;
  status: DependencyUpdateStatus;
  packageManager: PrismaPackageManager | null;
  command: string;
  stdout: string | null;
  stderr: string | null;
  startedAt: Date;
  completedAt: Date | null;
  createdAt: Date;
}): DependencyUpdateRun {
  return new DependencyUpdateRun(
    record.id,
    record.projectId,
    record.status === DependencyUpdateStatus.SUCCESS ? 'success' : 'failed',
    record.packageManager,
    record.command,
    record.stdout,
    record.stderr,
    record.startedAt,
    record.completedAt,
    record.createdAt,
  );
}

@Injectable()
export class PrismaDependencyRepository implements DependencyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByProjectId(projectId: string): Promise<ProjectDependency[]> {
    const records = await this.prisma.projectDependency.findMany({
      where: { projectId },
      orderBy: [{ isOutdated: 'desc' }, { name: 'asc' }],
    });

    return records.map(toProjectDependency);
  }

  async saveScan(input: SaveDependencyScanInput): Promise<DependencyScanRun> {
    const scannedAt = input.scannedAt;

    await this.prisma.$transaction(async (tx) => {
      for (const dependency of input.dependencies) {
        await tx.projectDependency.upsert({
          where: {
            projectId_name_type: {
              projectId: input.projectId,
              name: dependency.name,
              type:
                dependency.kind === 'development'
                  ? DependencyType.DEVELOPMENT
                  : DependencyType.PRODUCTION,
            },
          },
          create: {
            projectId: input.projectId,
            name: dependency.name,
            declaredVersion: dependency.declaredVersion,
            currentVersion: dependency.currentVersion,
            wantedVersion: dependency.wantedVersion,
            latestVersion: dependency.latestVersion,
            type:
              dependency.kind === 'development'
                ? DependencyType.DEVELOPMENT
                : DependencyType.PRODUCTION,
            isOutdated: dependency.isOutdated,
            scannedAt,
          },
          update: {
            declaredVersion: dependency.declaredVersion,
            currentVersion: dependency.currentVersion,
            wantedVersion: dependency.wantedVersion,
            latestVersion: dependency.latestVersion,
            isOutdated: dependency.isOutdated,
            scannedAt,
          },
        });
      }

      await tx.dependencyScanRun.create({
        data: {
          projectId: input.projectId,
          totalCount: input.dependencies.length,
          outdatedCount: input.outdatedCount,
          scannedAt,
        },
      });
    });

    const latestScan = await this.prisma.dependencyScanRun.findFirst({
      where: { projectId: input.projectId },
      orderBy: { scannedAt: 'desc' },
    });

    if (!latestScan) {
      throw new Error('Failed to persist dependency scan run');
    }

    return toDependencyScanRun(latestScan);
  }

  async listUpdateHistory(filter: ListDependencyHistoryFilter): Promise<{
    runs: DependencyUpdateRun[];
    total: number;
  }> {
    const skip = (filter.page - 1) * filter.limit;
    const where = { projectId: filter.projectId };

    const [records, total] = await Promise.all([
      this.prisma.dependencyUpdateRun.findMany({
        where,
        skip,
        take: filter.limit,
        orderBy: { startedAt: 'desc' },
      }),
      this.prisma.dependencyUpdateRun.count({ where }),
    ]);

    return {
      runs: records.map(toDependencyUpdateRun),
      total,
    };
  }

  async createUpdateRun(input: CreateDependencyUpdateRunInput): Promise<DependencyUpdateRun> {
    const record = await this.prisma.dependencyUpdateRun.create({
      data: {
        projectId: input.projectId,
        status:
          input.status === 'success'
            ? DependencyUpdateStatus.SUCCESS
            : DependencyUpdateStatus.FAILED,
        packageManager: input.packageManager
          ? (input.packageManager as PrismaPackageManager)
          : null,
        command: input.command,
        stdout: input.stdout,
        stderr: input.stderr,
        startedAt: input.startedAt,
        completedAt: input.completedAt,
      },
    });

    return toDependencyUpdateRun(record);
  }

  async listScanHistory(projectId: string, limit = 20): Promise<DependencyScanRun[]> {
    const records = await this.prisma.dependencyScanRun.findMany({
      where: { projectId },
      orderBy: { scannedAt: 'desc' },
      take: limit,
    });

    return records.map(toDependencyScanRun);
  }
}
