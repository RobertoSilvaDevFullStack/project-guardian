import { Injectable } from '@nestjs/common';
import { PackageManager } from '@prisma/client';
import { PackageManager as SharedPackageManager } from '@guardian/shared';
import { Project, ProjectRepository } from '../../domain';
import { PrismaService } from '../database/prisma.service';

function mapPackageManager(value: PackageManager | null): SharedPackageManager | null {
  return value ? (value as SharedPackageManager) : null;
}

function toProject(record: {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  localPath: string;
  repositoryUrl: string | null;
  packageManager: PackageManager | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): Project {
  return new Project(
    record.id,
    record.workspaceId,
    record.name,
    record.slug,
    record.localPath,
    record.repositoryUrl,
    mapPackageManager(record.packageManager),
    record.isActive,
    record.createdAt,
    record.updatedAt,
  );
}

@Injectable()
export class PrismaProjectRepository implements ProjectRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Project | null> {
    const record = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
    });
    return record ? toProject(record) : null;
  }

  async findByWorkspaceAndSlug(workspaceId: string, slug: string): Promise<Project | null> {
    const record = await this.prisma.project.findFirst({
      where: { workspaceId, slug, deletedAt: null },
    });
    return record ? toProject(record) : null;
  }

  async findByWorkspaceAndLocalPath(
    workspaceId: string,
    localPath: string,
  ): Promise<Project | null> {
    const record = await this.prisma.project.findFirst({
      where: { workspaceId, localPath, deletedAt: null },
    });
    return record ? toProject(record) : null;
  }

  async findAll(filter: {
    page: number;
    limit: number;
    workspaceId?: string;
    isActive?: boolean;
  }): Promise<{ projects: Project[]; total: number }> {
    const skip = (filter.page - 1) * filter.limit;
    const where = {
      deletedAt: null,
      ...(filter.workspaceId ? { workspaceId: filter.workspaceId } : {}),
      ...(filter.isActive !== undefined ? { isActive: filter.isActive } : {}),
    };

    const [records, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take: filter.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.project.count({ where }),
    ]);

    return { projects: records.map(toProject), total };
  }

  async create(data: {
    workspaceId: string;
    name: string;
    slug: string;
    localPath: string;
    repositoryUrl?: string | null;
    packageManager?: SharedPackageManager | null;
    isActive?: boolean;
  }): Promise<Project> {
    const record = await this.prisma.project.create({
      data: {
        workspaceId: data.workspaceId,
        name: data.name,
        slug: data.slug,
        localPath: data.localPath,
        repositoryUrl: data.repositoryUrl ?? null,
        packageManager: data.packageManager ?? null,
        isActive: data.isActive ?? true,
      },
    });
    return toProject(record);
  }

  async update(
    id: string,
    data: {
      name?: string;
      slug?: string;
      localPath?: string;
      repositoryUrl?: string | null;
      packageManager?: SharedPackageManager | null;
      isActive?: boolean;
    },
  ): Promise<Project> {
    const record = await this.prisma.project.update({
      where: { id },
      data,
    });
    return toProject(record);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.project.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async workspaceExists(workspaceId: string): Promise<boolean> {
    const count = await this.prisma.workspace.count({
      where: { id: workspaceId, deletedAt: null },
    });
    return count > 0;
  }
}
