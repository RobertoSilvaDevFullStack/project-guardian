import { BuildRun } from '../entities/build.entity';

export interface CreateBuildRunInput {
  projectId: string;
  status: 'success' | 'failed';
  packageManager: string | null;
  command: string;
  scriptName: string;
  stdout: string | null;
  stderr: string | null;
  exitCode: number | null;
  startedAt: Date;
  completedAt: Date | null;
  durationMs: number | null;
}

export interface ListBuildHistoryFilter {
  projectId: string;
  page: number;
  limit: number;
}

export interface PaginatedBuildRuns {
  builds: BuildRun[];
  total: number;
}

export interface BuildRepository {
  create(input: CreateBuildRunInput): Promise<BuildRun>;
  findById(id: string): Promise<BuildRun | null>;
  listByProjectId(filter: ListBuildHistoryFilter): Promise<PaginatedBuildRuns>;
}

export const BUILD_REPOSITORY = Symbol('BUILD_REPOSITORY');
