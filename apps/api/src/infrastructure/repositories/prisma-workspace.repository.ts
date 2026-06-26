import { Injectable } from '@nestjs/common';
import { Workspace, WorkspaceRepository } from '../../domain';
import { PrismaService } from '../database/prisma.service';

function toWorkspace(record: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Workspace {
  return new Workspace(
    record.id,
    record.name,
    record.slug,
    record.description,
    record.createdAt,
    record.updatedAt,
  );
}

@Injectable()
export class PrismaWorkspaceRepository implements WorkspaceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Workspace | null> {
    const record = await this.prisma.workspace.findFirst({
      where: { id, deletedAt: null },
    });
    return record ? toWorkspace(record) : null;
  }

  async findBySlug(slug: string): Promise<Workspace | null> {
    const record = await this.prisma.workspace.findFirst({
      where: { slug, deletedAt: null },
    });
    return record ? toWorkspace(record) : null;
  }

  async findAll(page: number, limit: number): Promise<{ workspaces: Workspace[]; total: number }> {
    const skip = (page - 1) * limit;
    const [records, total] = await Promise.all([
      this.prisma.workspace.findMany({
        where: { deletedAt: null },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.workspace.count({ where: { deletedAt: null } }),
    ]);

    return { workspaces: records.map(toWorkspace), total };
  }

  async create(data: {
    name: string;
    slug: string;
    description?: string | null;
  }): Promise<Workspace> {
    const record = await this.prisma.workspace.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description ?? null,
      },
    });
    return toWorkspace(record);
  }

  async update(
    id: string,
    data: { name?: string; slug?: string; description?: string | null },
  ): Promise<Workspace> {
    const record = await this.prisma.workspace.update({
      where: { id },
      data,
    });
    return toWorkspace(record);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.workspace.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
