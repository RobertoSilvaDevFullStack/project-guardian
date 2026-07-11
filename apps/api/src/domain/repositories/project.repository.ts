import { PackageManager } from '@guardian/shared';
import { Project } from '../entities/project.entity';

export interface CreateProjectData {
  workspaceId: string;
  name: string;
  slug: string;
  localPath: string;
  repositoryUrl?: string | null;
  packageManager?: PackageManager | null;
  isActive?: boolean;
}

export interface UpdateProjectData {
  name?: string;
  slug?: string;
  localPath?: string;
  repositoryUrl?: string | null;
  packageManager?: PackageManager | null;
  isActive?: boolean;
}

export interface ListProjectsFilter {
  page: number;
  limit: number;
  workspaceId?: string;
  isActive?: boolean;
}

export interface PaginatedProjects {
  projects: Project[];
  total: number;
}

export interface ProjectRepository {
  findById(id: string): Promise<Project | null>;
  findByWorkspaceAndSlug(workspaceId: string, slug: string): Promise<Project | null>;
  findByWorkspaceAndLocalPath(workspaceId: string, localPath: string): Promise<Project | null>;
  findAll(filter: ListProjectsFilter): Promise<PaginatedProjects>;
  create(data: CreateProjectData): Promise<Project>;
  update(id: string, data: UpdateProjectData): Promise<Project>;
  softDelete(id: string): Promise<void>;
  workspaceExists(workspaceId: string): Promise<boolean>;
}

export const PROJECT_REPOSITORY = Symbol('PROJECT_REPOSITORY');
