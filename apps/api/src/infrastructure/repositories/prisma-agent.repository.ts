import { Injectable } from '@nestjs/common';
import { AiProviderType, Prisma } from '@prisma/client';
import {
  AgentRepository,
  type CreateAgentData,
  type ListAgentsFilter,
  type UpdateAgentData,
} from '../../domain/repositories/agent.repository';
import { ProjectAgent } from '../../domain/entities/agent.entity';
import { PrismaService } from '../database/prisma.service';

function toProjectAgent(record: {
  id: string;
  projectId: string;
  providerId: string;
  name: string;
  slug: string;
  description: string | null;
  systemPrompt: string;
  model: string | null;
  temperature: Prisma.Decimal | null;
  isActive: boolean;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
  provider: { name: string; slug: string; type: AiProviderType };
}): ProjectAgent {
  return new ProjectAgent(
    record.id,
    record.projectId,
    record.providerId,
    record.provider.slug,
    record.provider.name,
    record.name,
    record.slug,
    record.description,
    record.systemPrompt,
    record.model,
    record.temperature ? Number(record.temperature) : null,
    record.isActive,
    record.isDefault,
    record.createdAt,
    record.updatedAt,
  );
}

const agentInclude = {
  provider: { select: { name: true, slug: true, type: true } },
} as const;

@Injectable()
export class PrismaAgentRepository implements AgentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<ProjectAgent | null> {
    const record = await this.prisma.projectAgent.findFirst({
      where: { id, deletedAt: null },
      include: agentInclude,
    });

    return record ? toProjectAgent(record) : null;
  }

  async findBySlug(slug: string): Promise<ProjectAgent | null> {
    const record = await this.prisma.projectAgent.findFirst({
      where: { slug, deletedAt: null },
      include: agentInclude,
    });

    return record ? toProjectAgent(record) : null;
  }

  async findAll(filter: ListAgentsFilter) {
    const skip = (filter.page - 1) * filter.limit;
    const where = {
      deletedAt: null,
      ...(filter.projectId ? { projectId: filter.projectId } : {}),
      ...(filter.isActive !== undefined ? { isActive: filter.isActive } : {}),
    };

    const [records, total] = await Promise.all([
      this.prisma.projectAgent.findMany({
        where,
        skip,
        take: filter.limit,
        orderBy: { createdAt: 'desc' },
        include: agentInclude,
      }),
      this.prisma.projectAgent.count({ where }),
    ]);

    return {
      agents: records.map(toProjectAgent),
      total,
    };
  }

  async create(data: CreateAgentData): Promise<ProjectAgent> {
    const record = await this.prisma.projectAgent.create({
      data: {
        projectId: data.projectId,
        providerId: data.providerId,
        name: data.name,
        slug: data.slug,
        description: data.description ?? null,
        systemPrompt: data.systemPrompt,
        model: data.model ?? null,
        temperature: data.temperature ?? null,
        isActive: data.isActive ?? true,
        isDefault: data.isDefault ?? false,
      },
      include: agentInclude,
    });

    return toProjectAgent(record);
  }

  async update(id: string, data: UpdateAgentData): Promise<ProjectAgent> {
    const record = await this.prisma.projectAgent.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.systemPrompt !== undefined ? { systemPrompt: data.systemPrompt } : {}),
        ...(data.model !== undefined ? { model: data.model } : {}),
        ...(data.temperature !== undefined ? { temperature: data.temperature } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        ...(data.isDefault !== undefined ? { isDefault: data.isDefault } : {}),
        ...(data.providerId !== undefined ? { providerId: data.providerId } : {}),
      },
      include: agentInclude,
    });

    return toProjectAgent(record);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.projectAgent.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false, isDefault: false },
    });
  }

  async providerExists(providerId: string): Promise<boolean> {
    const count = await this.prisma.aiProvider.count({
      where: { id: providerId, isActive: true },
    });
    return count > 0;
  }

  async projectExists(projectId: string): Promise<boolean> {
    const count = await this.prisma.project.count({
      where: { id: projectId, deletedAt: null },
    });
    return count > 0;
  }

  async clearDefaultForProject(projectId: string, exceptAgentId?: string): Promise<void> {
    await this.prisma.projectAgent.updateMany({
      where: {
        projectId,
        deletedAt: null,
        ...(exceptAgentId ? { id: { not: exceptAgentId } } : {}),
      },
      data: { isDefault: false },
    });
  }
}
