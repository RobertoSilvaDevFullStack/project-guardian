import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Workspace, WORKSPACE_REPOSITORY, WorkspaceRepository } from '../../domain';
import { slugify } from '../../domain/services/slug.util';

export interface CreateWorkspaceInput {
  name: string;
  slug?: string;
  description?: string | null;
}

@Injectable()
export class CreateWorkspaceUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY) private readonly workspaceRepository: WorkspaceRepository,
  ) {}

  async execute(input: CreateWorkspaceInput): Promise<Workspace> {
    const slug = input.slug ?? slugify(input.name);
    const existing = await this.workspaceRepository.findBySlug(slug);

    if (existing) {
      throw new ConflictException('Workspace slug already exists');
    }

    return this.workspaceRepository.create({
      name: input.name,
      slug,
      description: input.description,
    });
  }
}

export interface UpdateWorkspaceInput {
  id: string;
  name?: string;
  slug?: string;
  description?: string | null;
}

@Injectable()
export class UpdateWorkspaceUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY) private readonly workspaceRepository: WorkspaceRepository,
  ) {}

  async execute(input: UpdateWorkspaceInput): Promise<Workspace> {
    const existing = await this.workspaceRepository.findById(input.id);

    if (!existing) {
      throw new NotFoundException('Workspace not found');
    }

    if (input.slug && input.slug !== existing.slug) {
      const slugTaken = await this.workspaceRepository.findBySlug(input.slug);
      if (slugTaken) {
        throw new ConflictException('Workspace slug already exists');
      }
    }

    return this.workspaceRepository.update(input.id, {
      name: input.name,
      slug: input.slug,
      description: input.description,
    });
  }
}

@Injectable()
export class DeleteWorkspaceUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY) private readonly workspaceRepository: WorkspaceRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const existing = await this.workspaceRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Workspace not found');
    }

    await this.workspaceRepository.softDelete(id);
  }
}

@Injectable()
export class ListWorkspacesUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY) private readonly workspaceRepository: WorkspaceRepository,
  ) {}

  async execute(page: number, limit: number): Promise<{ workspaces: Workspace[]; total: number }> {
    return this.workspaceRepository.findAll(page, limit);
  }
}

@Injectable()
export class GetWorkspaceUseCase {
  constructor(
    @Inject(WORKSPACE_REPOSITORY) private readonly workspaceRepository: WorkspaceRepository,
  ) {}

  async execute(id: string): Promise<Workspace> {
    const workspace = await this.workspaceRepository.findById(id);

    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    return workspace;
  }
}
