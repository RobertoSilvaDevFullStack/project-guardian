import { GitOperationRun } from '../entities/git.entity';

export interface CreateGitOperationRunInput {
  projectId: string;
  operation: 'pull' | 'commit' | 'push';
  status: 'success' | 'failed';
  command: string;
  message?: string | null;
  stdout: string | null;
  stderr: string | null;
  exitCode: number | null;
  startedAt: Date;
  completedAt: Date | null;
  durationMs: number | null;
}

export interface ListGitHistoryFilter {
  projectId: string;
  page: number;
  limit: number;
}

export interface PaginatedGitOperations {
  operations: GitOperationRun[];
  total: number;
}

export interface GitRepository {
  create(input: CreateGitOperationRunInput): Promise<GitOperationRun>;
  listByProjectId(filter: ListGitHistoryFilter): Promise<PaginatedGitOperations>;
}

export const GIT_REPOSITORY = Symbol('GIT_REPOSITORY');
