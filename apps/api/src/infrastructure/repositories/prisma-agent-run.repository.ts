import { Injectable } from '@nestjs/common';
import { AgentRunStatus, AgentRunTrigger } from '@prisma/client';
import {
  AgentRunRepository,
  type CreateAgentRunInput,
  type ListAgentRunsFilter,
} from '../../domain/repositories/agent-run.repository';
import {
  ProjectAgentRun,
  type AgentRunStatusKind,
  type AgentRunTriggerKind,
} from '../../domain/entities/agent.entity';
import { PrismaService } from '../database/prisma.service';

function mapStatus(status: AgentRunStatus): AgentRunStatusKind {
  switch (status) {
    case AgentRunStatus.FAILED:
      return 'failed';
    case AgentRunStatus.CANCELLED:
      return 'cancelled';
    case AgentRunStatus.RUNNING:
      return 'running';
    default:
      return 'success';
  }
}

function mapTrigger(trigger: AgentRunTrigger): AgentRunTriggerKind {
  switch (trigger) {
    case AgentRunTrigger.CRON:
      return 'cron';
    case AgentRunTrigger.BUILD_FAILED:
      return 'build_failed';
    case AgentRunTrigger.SCAN_COMPLETED:
      return 'scan_completed';
    case AgentRunTrigger.DEPENDENCY_UPDATE:
      return 'dependency_update';
    default:
      return 'manual';
  }
}

function toPrismaStatus(status: AgentRunStatusKind): AgentRunStatus {
  switch (status) {
    case 'failed':
      return AgentRunStatus.FAILED;
    case 'cancelled':
      return AgentRunStatus.CANCELLED;
    case 'running':
      return AgentRunStatus.RUNNING;
    default:
      return AgentRunStatus.SUCCESS;
  }
}

function toPrismaTrigger(trigger: AgentRunTriggerKind): AgentRunTrigger {
  switch (trigger) {
    case 'cron':
      return AgentRunTrigger.CRON;
    case 'build_failed':
      return AgentRunTrigger.BUILD_FAILED;
    case 'scan_completed':
      return AgentRunTrigger.SCAN_COMPLETED;
    case 'dependency_update':
      return AgentRunTrigger.DEPENDENCY_UPDATE;
    default:
      return AgentRunTrigger.MANUAL;
  }
}

function toProjectAgentRun(record: {
  id: string;
  agentId: string;
  status: AgentRunStatus;
  triggerType: AgentRunTrigger;
  input: string | null;
  output: string | null;
  startedAt: Date;
  finishedAt: Date | null;
  durationMs: number | null;
  createdAt: Date;
  agent: { name: string };
}): ProjectAgentRun {
  return new ProjectAgentRun(
    record.id,
    record.agentId,
    record.agent.name,
    mapStatus(record.status),
    mapTrigger(record.triggerType),
    record.input,
    record.output,
    record.startedAt,
    record.finishedAt,
    record.durationMs,
    record.createdAt,
  );
}

const runInclude = {
  agent: { select: { name: true } },
} as const;

@Injectable()
export class PrismaAgentRunRepository implements AgentRunRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateAgentRunInput): Promise<ProjectAgentRun> {
    const record = await this.prisma.projectAgentRun.create({
      data: {
        agentId: input.agentId,
        status: toPrismaStatus(input.status),
        triggerType: toPrismaTrigger(input.triggerType),
        input: input.input ?? null,
        output: input.output ?? null,
        startedAt: input.startedAt,
        finishedAt: input.finishedAt ?? null,
        durationMs: input.durationMs ?? null,
      },
      include: runInclude,
    });

    return toProjectAgentRun(record);
  }

  async findById(id: string): Promise<ProjectAgentRun | null> {
    const record = await this.prisma.projectAgentRun.findUnique({
      where: { id },
      include: runInclude,
    });

    return record ? toProjectAgentRun(record) : null;
  }

  async listByAgentId(filter: ListAgentRunsFilter) {
    const skip = (filter.page - 1) * filter.limit;
    const where = { agentId: filter.agentId };

    const [records, total] = await Promise.all([
      this.prisma.projectAgentRun.findMany({
        where,
        skip,
        take: filter.limit,
        orderBy: { startedAt: 'desc' },
        include: runInclude,
      }),
      this.prisma.projectAgentRun.count({ where }),
    ]);

    return {
      runs: records.map(toProjectAgentRun),
      total,
    };
  }
}
