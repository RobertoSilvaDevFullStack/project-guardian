import { Workspace } from '../entities/workspace.entity';

export interface CreateWorkspaceData {
  name: string;
  slug: string;
  description?: string | null;
}

export interface UpdateWorkspaceData {
  name?: string;
  slug?: string;
  description?: string | null;
}

export interface PaginatedWorkspaces {
  workspaces: Workspace[];
  total: number;
}

export interface WorkspaceRepository {
  findById(id: string): Promise<Workspace | null>;
  findBySlug(slug: string): Promise<Workspace | null>;
  findAll(page: number, limit: number): Promise<PaginatedWorkspaces>;
  create(data: CreateWorkspaceData): Promise<Workspace>;
  update(id: string, data: UpdateWorkspaceData): Promise<Workspace>;
  softDelete(id: string): Promise<void>;
}

export const WORKSPACE_REPOSITORY = Symbol('WORKSPACE_REPOSITORY');
