import { Injectable } from '@nestjs/common';
import { AuditAction, AuditResult, Prisma } from '@prisma/client';
import {
  AuditLogRepository,
  type CreateAuditLogInput,
  type ListAuditLogsFilter,
} from '../../domain/repositories/audit-log.repository';
import { AuditLog, type AuditActionKind } from '../../domain/entities/audit-log.entity';
import { PrismaService } from '../database/prisma.service';

function mapAction(action: AuditAction): AuditActionKind {
  switch (action) {
    case AuditAction.USER_LOGOUT:
      return 'user_logout';
    case AuditAction.PROJECT_REGISTERED:
      return 'project_registered';
    case AuditAction.DEPENDENCY_SCAN:
      return 'dependency_scan';
    case AuditAction.DEPENDENCY_UPDATE:
      return 'dependency_update';
    case AuditAction.BUILD_EXECUTED:
      return 'build_executed';
    case AuditAction.GIT_PULL:
      return 'git_pull';
    case AuditAction.GIT_COMMIT:
      return 'git_commit';
    case AuditAction.GIT_PUSH:
      return 'git_push';
    case AuditAction.WORKSPACE_CREATED:
      return 'workspace_created';
    default:
      return 'user_login';
  }
}

function toPrismaAction(action: AuditActionKind): AuditAction {
  switch (action) {
    case 'user_logout':
      return AuditAction.USER_LOGOUT;
    case 'project_registered':
      return AuditAction.PROJECT_REGISTERED;
    case 'dependency_scan':
      return AuditAction.DEPENDENCY_SCAN;
    case 'dependency_update':
      return AuditAction.DEPENDENCY_UPDATE;
    case 'build_executed':
      return AuditAction.BUILD_EXECUTED;
    case 'git_pull':
      return AuditAction.GIT_PULL;
    case 'git_commit':
      return AuditAction.GIT_COMMIT;
    case 'git_push':
      return AuditAction.GIT_PUSH;
    case 'workspace_created':
      return AuditAction.WORKSPACE_CREATED;
    default:
      return AuditAction.USER_LOGIN;
  }
}

function toAuditLog(record: {
  id: string;
  userId: string | null;
  projectId: string | null;
  action: AuditAction;
  result: AuditResult;
  ipAddress: string | null;
  message: string | null;
  metadata: Prisma.JsonValue | null;
  createdAt: Date;
  user: { email: string } | null;
  project: { name: string } | null;
}): AuditLog {
  return new AuditLog(
    record.id,
    record.userId,
    record.user?.email ?? null,
    record.projectId,
    record.project?.name ?? null,
    mapAction(record.action),
    record.result === AuditResult.SUCCESS ? 'success' : 'failed',
    record.ipAddress,
    record.message,
    record.metadata && typeof record.metadata === 'object' && !Array.isArray(record.metadata)
      ? (record.metadata as Record<string, unknown>)
      : null,
    record.createdAt,
  );
}

const auditLogInclude = {
  user: { select: { email: true } },
  project: { select: { name: true } },
} as const;

@Injectable()
export class PrismaAuditLogRepository implements AuditLogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateAuditLogInput): Promise<AuditLog> {
    const record = await this.prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        projectId: input.projectId ?? null,
        action: toPrismaAction(input.action),
        result: input.result === 'success' ? AuditResult.SUCCESS : AuditResult.FAILED,
        ipAddress: input.ipAddress ?? null,
        message: input.message ?? null,
        metadata:
          input.metadata === undefined || input.metadata === null
            ? Prisma.JsonNull
            : (input.metadata as Prisma.InputJsonValue),
      },
      include: auditLogInclude,
    });

    return toAuditLog(record);
  }

  async findById(id: string): Promise<AuditLog | null> {
    const record = await this.prisma.auditLog.findUnique({
      where: { id },
      include: auditLogInclude,
    });

    return record ? toAuditLog(record) : null;
  }

  async list(filter: ListAuditLogsFilter) {
    const skip = (filter.page - 1) * filter.limit;
    const where: Prisma.AuditLogWhereInput = {};

    if (filter.userId) {
      where.userId = filter.userId;
    }

    if (filter.projectId) {
      where.projectId = filter.projectId;
    }

    if (filter.action) {
      where.action = toPrismaAction(filter.action);
    }

    if (filter.from || filter.to) {
      where.createdAt = {};

      if (filter.from) {
        where.createdAt.gte = filter.from;
      }

      if (filter.to) {
        where.createdAt.lte = filter.to;
      }
    }

    const [records, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: filter.limit,
        orderBy: { createdAt: 'desc' },
        include: auditLogInclude,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs: records.map(toAuditLog),
      total,
    };
  }
}
