import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ConflictException } from '@nestjs/common';
import { CreateWorkspaceUseCase } from '../src/application/workspaces/workspace.use-cases';
import { Workspace } from '../src/domain';

describe('CreateWorkspaceUseCase', () => {
  const workspaceRepository = {
    findById: vi.fn(),
    findBySlug: vi.fn(),
    findAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
  };

  let useCase: CreateWorkspaceUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    useCase = new CreateWorkspaceUseCase(workspaceRepository);
  });

  it('creates workspace with generated slug', async () => {
    const created = new Workspace('ws-1', 'Personal', 'personal', null, new Date(), new Date());

    workspaceRepository.findBySlug.mockResolvedValue(null);
    workspaceRepository.create.mockResolvedValue(created);

    const result = await useCase.execute({ name: 'Personal' });

    expect(result.slug).toBe('personal');
    expect(workspaceRepository.create).toHaveBeenCalledWith({
      name: 'Personal',
      slug: 'personal',
      description: undefined,
    });
  });

  it('throws when slug already exists', async () => {
    workspaceRepository.findBySlug.mockResolvedValue(
      new Workspace('ws-1', 'Personal', 'personal', null, new Date(), new Date()),
    );

    await expect(useCase.execute({ name: 'Personal' })).rejects.toThrow(ConflictException);
  });
});
