import { Injectable } from '@nestjs/common';
import { BuildStatus, PackageManager as PrismaPackageManager } from '@prisma/client';
import {
  BuildRepository,
  type CreateBuildRunInput,
  type ListBuildHistoryFilter,
} from '../../domain/repositories/build.repository';
import { BuildRun } from '../../domain/entities/build.entity';
import { PrismaService } from '../database/prisma.service';

function toBuildRun(record: {
  id: string;
  projectId: string;
  status: BuildStatus;
  packageManager: PrismaPackageManager | null;
  command: string;
  scriptName: string;
  stdout: string | null;
  stderr: string | null;
  exitCode: number | null;
  startedAt: Date;
  completedAt: Date | null;
  durationMs: number | null;
  createdAt: Date;
}): BuildRun {
  return new BuildRun(
    record.id,
    record.projectId,
    record.status === BuildStatus.SUCCESS ? 'success' : 'failed',
    record.packageManager,
    record.command,
    record.scriptName,
    record.stdout,
    record.stderr,
    record.exitCode,
    record.startedAt,
    record.completedAt,
    record.durationMs,
    record.createdAt,
  );
}

@Injectable()
export class PrismaBuildRepository implements BuildRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateBuildRunInput): Promise<BuildRun> {
    const record = await this.prisma.buildRun.create({
      data: {
        projectId: input.projectId,
        status: input.status === 'success' ? BuildStatus.SUCCESS : BuildStatus.FAILED,
        packageManager: input.packageManager
          ? (input.packageManager as PrismaPackageManager)
          : null,
        command: input.command,
        scriptName: input.scriptName,
        stdout: input.stdout,
        stderr: input.stderr,
        exitCode: input.exitCode,
        startedAt: input.startedAt,
        completedAt: input.completedAt,
        durationMs: input.durationMs,
      },
    });

    return toBuildRun(record);
  }

  async findById(id: string): Promise<BuildRun | null> {
    const record = await this.prisma.buildRun.findUnique({ where: { id } });
    return record ? toBuildRun(record) : null;
  }

  async listByProjectId(filter: ListBuildHistoryFilter): Promise<{
    builds: BuildRun[];
    total: number;
  }> {
    const skip = (filter.page - 1) * filter.limit;
    const where = { projectId: filter.projectId };

    const [records, total] = await Promise.all([
      this.prisma.buildRun.findMany({
        where,
        skip,
        take: filter.limit,
        orderBy: { startedAt: 'desc' },
      }),
      this.prisma.buildRun.count({ where }),
    ]);

    return {
      builds: records.map(toBuildRun),
      total,
    };
  }
}
