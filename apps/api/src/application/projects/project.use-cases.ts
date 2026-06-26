import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PackageManager } from '@guardian/shared';
import { Project, PROJECT_REPOSITORY, ProjectRepository } from '../../domain';
import { slugify } from '../../domain/services/slug.util';

export interface CreateProjectInput {
  workspaceId: string;
  name: string;
  slug?: string;
  localPath: string;
  repositoryUrl?: string | null;
  packageManager?: PackageManager | null;
  isActive?: boolean;
}

@Injectable()
export class CreateProjectUseCase {
  constructor(@Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository) {}

  async execute(input: CreateProjectInput): Promise<Project> {
    const workspaceExists = await this.projectRepository.workspaceExists(input.workspaceId);

    if (!workspaceExists) {
      throw new NotFoundException('Workspace not found');
    }

    const slug = input.slug ?? slugify(input.name);
    const existing = await this.projectRepository.findByWorkspaceAndSlug(input.workspaceId, slug);

    if (existing) {
      throw new ConflictException('Project slug already exists in this workspace');
    }

    return this.projectRepository.create({
      workspaceId: input.workspaceId,
      name: input.name,
      slug,
      localPath: input.localPath,
      repositoryUrl: input.repositoryUrl,
      packageManager: input.packageManager,
      isActive: input.isActive,
    });
  }
}

export interface UpdateProjectInput {
  id: string;
  name?: string;
  slug?: string;
  localPath?: string;
  repositoryUrl?: string | null;
  packageManager?: PackageManager | null;
  isActive?: boolean;
}

@Injectable()
export class UpdateProjectUseCase {
  constructor(@Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository) {}

  async execute(input: UpdateProjectInput): Promise<Project> {
    const existing = await this.projectRepository.findById(input.id);

    if (!existing) {
      throw new NotFoundException('Project not found');
    }

    if (input.slug && input.slug !== existing.slug) {
      const slugTaken = await this.projectRepository.findByWorkspaceAndSlug(
        existing.workspaceId,
        input.slug,
      );
      if (slugTaken) {
        throw new ConflictException('Project slug already exists in this workspace');
      }
    }

    return this.projectRepository.update(input.id, {
      name: input.name,
      slug: input.slug,
      localPath: input.localPath,
      repositoryUrl: input.repositoryUrl,
      packageManager: input.packageManager,
      isActive: input.isActive,
    });
  }
}

@Injectable()
export class DeleteProjectUseCase {
  constructor(@Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository) {}

  async execute(id: string): Promise<void> {
    const existing = await this.projectRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Project not found');
    }

    await this.projectRepository.softDelete(id);
  }
}

export interface ListProjectsInput {
  page: number;
  limit: number;
  workspaceId?: string;
  isActive?: boolean;
}

@Injectable()
export class ListProjectsUseCase {
  constructor(@Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository) {}

  async execute(input: ListProjectsInput): Promise<{ projects: Project[]; total: number }> {
    if (input.workspaceId) {
      const workspaceExists = await this.projectRepository.workspaceExists(input.workspaceId);
      if (!workspaceExists) {
        throw new BadRequestException('Invalid workspaceId');
      }
    }

    return this.projectRepository.findAll(input);
  }
}

@Injectable()
export class GetProjectUseCase {
  constructor(@Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository) {}

  async execute(id: string): Promise<Project> {
    const project = await this.projectRepository.findById(id);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }
}
