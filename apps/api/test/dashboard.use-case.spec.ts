import { describe, expect, it, vi, beforeEach } from 'vitest';
import { GetDashboardUseCase } from '../src/application/dashboard/dashboard.use-cases';

describe('GetDashboardUseCase', () => {
  const dashboardRepository = {
    getGlobalStats: vi.fn(),
    getProjectStats: vi.fn(),
  };

  let useCase: GetDashboardUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    useCase = new GetDashboardUseCase(dashboardRepository);
  });

  it('returns global dashboard stats', async () => {
    const stats = {
      projects: 5,
      healthyProjects: 4,
      failedProjects: 1,
      workspaces: 2,
      pendingDependencies: 0,
      activeAgents: 0,
      lastScan: null,
      recentActivity: [],
    };

    dashboardRepository.getGlobalStats.mockResolvedValue(stats);

    const result = await useCase.execute();

    expect(result).toEqual(stats);
    expect(dashboardRepository.getGlobalStats).toHaveBeenCalledOnce();
  });
});
