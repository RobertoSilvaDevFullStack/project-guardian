import { Injectable } from '@nestjs/common';
import { GitOperationStatus, GitOperationType } from '@prisma/client';
import {
  GitRepository,
  type CreateGitOperationRunInput,
  type ListGitHistoryFilter,
} from '../../domain/repositories/git.repository';
import { GitOperationRun, type GitOperationKind } from '../../domain/entities/git.entity';
import { PrismaService } from '../database/prisma.service';

function mapOperationType(type: GitOperationType): GitOperationKind {
  switch (type) {
    case GitOperationType.COMMIT:
      return 'commit';
    case GitOperationType.PUSH:
      return 'push';
    default:
      return 'pull';
  }
}

function toGitOperationRun(record: {
  id: string;
  projectId: string;
  operation: GitOperationType;
  status: GitOperationStatus;
  command: string;
  message: string | null;
  stdout: string | null;
  stderr: string | null;
  exitCode: number | null;
  startedAt: Date;
  completedAt: Date | null;
  durationMs: number | null;
  createdAt: Date;
}): GitOperationRun {
  return new GitOperationRun(
    record.id,
    record.projectId,
    mapOperationType(record.operation),
    record.status === GitOperationStatus.SUCCESS ? 'success' : 'failed',
    record.command,
    record.message,
    record.stdout,
    record.stderr,
    record.exitCode,
    record.startedAt,
    record.completedAt,
    record.durationMs,
    record.createdAt,
  );
}

function toPrismaOperation(operation: GitOperationKind): GitOperationType {
  switch (operation) {
    case 'commit':
      return GitOperationType.COMMIT;
    case 'push':
      return GitOperationType.PUSH;
    default:
      return GitOperationType.PULL;
  }
}

@Injectable()
export class PrismaGitRepository implements GitRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateGitOperationRunInput): Promise<GitOperationRun> {
    const record = await this.prisma.gitOperationRun.create({
      data: {
        projectId: input.projectId,
        operation: toPrismaOperation(input.operation),
        status: input.status === 'success' ? GitOperationStatus.SUCCESS : GitOperationStatus.FAILED,
        command: input.command,
        message: input.message ?? null,
        stdout: input.stdout,
        stderr: input.stderr,
        exitCode: input.exitCode,
        startedAt: input.startedAt,
        completedAt: input.completedAt,
        durationMs: input.durationMs,
      },
    });

    return toGitOperationRun(record);
  }

  async listByProjectId(filter: ListGitHistoryFilter): Promise<{
    operations: GitOperationRun[];
    total: number;
  }> {
    const skip = (filter.page - 1) * filter.limit;
    const where = { projectId: filter.projectId };

    const [records, total] = await Promise.all([
      this.prisma.gitOperationRun.findMany({
        where,
        skip,
        take: filter.limit,
        orderBy: { startedAt: 'desc' },
      }),
      this.prisma.gitOperationRun.count({ where }),
    ]);

    return {
      operations: records.map(toGitOperationRun),
      total,
    };
  }
}
