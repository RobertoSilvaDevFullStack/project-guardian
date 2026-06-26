import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepository,
  GlobalDashboardStats,
  ProjectDashboardStats,
} from '../../domain';

@Injectable()
export class GetDashboardUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY) private readonly dashboardRepository: DashboardRepository,
  ) {}

  async execute(): Promise<GlobalDashboardStats> {
    return this.dashboardRepository.getGlobalStats();
  }
}

@Injectable()
export class GetProjectDashboardUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY) private readonly dashboardRepository: DashboardRepository,
  ) {}

  async execute(projectId: string): Promise<ProjectDashboardStats> {
    const stats = await this.dashboardRepository.getProjectStats(projectId);

    if (!stats) {
      throw new NotFoundException('Project not found');
    }

    return stats;
  }
}
