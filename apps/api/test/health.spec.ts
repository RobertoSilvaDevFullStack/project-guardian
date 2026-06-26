import { describe, expect, it, vi } from 'vitest';
import { HealthController } from '../src/presentation/health/health.controller';
import { PrismaService } from '../src/infrastructure/database/prisma.service';

describe('HealthController', () => {
  it('returns ok when database is healthy', async () => {
    const prisma = { isHealthy: vi.fn().mockResolvedValue(true) } as unknown as PrismaService;
    const controller = new HealthController(prisma);

    const result = await controller.check();

    expect(result).toMatchObject({
      status: 'ok',
      version: '0.1.0',
      database: 'connected',
    });
    expect(result.timestamp).toBeDefined();
  });

  it('returns error when database is down', async () => {
    const prisma = { isHealthy: vi.fn().mockResolvedValue(false) } as unknown as PrismaService;
    const controller = new HealthController(prisma);

    const result = await controller.check();

    expect(result).toMatchObject({
      status: 'error',
      database: 'disconnected',
    });
  });
});
