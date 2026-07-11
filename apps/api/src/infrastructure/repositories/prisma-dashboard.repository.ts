import { Injectable } from '@nestjs/common';
import {
  DashboardActivityItem,
  DashboardRepository,
  GlobalDashboardStats,
  ProjectDashboardStats,
} from '../../domain';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class PrismaDashboardRepository implements DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getGlobalStats(): Promise<GlobalDashboardStats> {
    const notDeleted = { deletedAt: null };

    const [
      projects,
      healthyProjects,
      failedProjects,
      workspaces,
      pendingDependencies,
      recentProjects,
      recentWorkspaces,
      lastDependencyScan,
      lastProjectUpdate,
    ] = await Promise.all([
      this.prisma.project.count({ where: notDeleted }),
      this.prisma.project.count({ where: { ...notDeleted, isActive: true } }),
      this.prisma.project.count({ where: { ...notDeleted, isActive: false } }),
      this.prisma.workspace.count({ where: notDeleted }),
      this.prisma.projectDependency.count({ where: { isOutdated: true } }),
      this.prisma.project.findMany({
        where: notDeleted,
        orderBy: { updatedAt: 'desc' },
        take: 5,
        select: { id: true, name: true, createdAt: true, updatedAt: true },
      }),
      this.prisma.workspace.findMany({
        where: notDeleted,
        orderBy: { createdAt: 'desc' },
        take: 3,
        select: { id: true, name: true, createdAt: true },
      }),
      this.prisma.dependencyScanRun.findFirst({
        orderBy: { scannedAt: 'desc' },
        select: { scannedAt: true },
      }),
      this.prisma.project.findFirst({
        where: notDeleted,
        orderBy: { updatedAt: 'desc' },
        select: { updatedAt: true },
      }),
    ]);

    const recentActivity = this.buildRecentActivity(recentProjects, recentWorkspaces);
    const lastScan = this.resolveLastScan(
      lastDependencyScan?.scannedAt ?? null,
      lastProjectUpdate?.updatedAt ?? null,
    );

    return {
      projects,
      healthyProjects,
      failedProjects,
      workspaces,
      pendingDependencies,
      activeAgents: 0,
      lastScan,
      recentActivity,
    };
  }

  private resolveLastScan(
    dependencyScanAt: Date | null,
    projectUpdatedAt: Date | null,
  ): string | null {
    const candidates = [dependencyScanAt, projectUpdatedAt].filter(
      (value): value is Date => value instanceof Date,
    );

    if (candidates.length === 0) {
      return null;
    }

    const latest = candidates.sort((a, b) => b.getTime() - a.getTime())[0];
    return latest.toISOString();
  }

  async getProjectStats(projectId: string): Promise<ProjectDashboardStats | null> {
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, deletedAt: null },
      include: { workspace: { select: { id: true, name: true } } },
    });

    if (!project) {
      return null;
    }

    return {
      projectId: project.id,
      name: project.name,
      slug: project.slug,
      isActive: project.isActive,
      workspaceId: project.workspaceId,
      workspaceName: project.workspace.name,
      lastScan: null,
      updatedAt: project.updatedAt,
    };
  }

  private buildRecentActivity(
    projects: { id: string; name: string; createdAt: Date; updatedAt: Date }[],
    workspaces: { id: string; name: string; createdAt: Date }[],
  ): DashboardActivityItem[] {
    const projectActivity: DashboardActivityItem[] = projects.map((project) => ({
      id: project.id,
      type:
        project.createdAt.getTime() === project.updatedAt.getTime()
          ? 'PROJECT_CREATED'
          : 'PROJECT_UPDATED',
      title: project.name,
      timestamp: project.updatedAt,
    }));

    const workspaceActivity: DashboardActivityItem[] = workspaces.map((workspace) => ({
      id: workspace.id,
      type: 'WORKSPACE_CREATED',
      title: workspace.name,
      timestamp: workspace.createdAt,
    }));

    return [...projectActivity, ...workspaceActivity]
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 8);
  }
}
