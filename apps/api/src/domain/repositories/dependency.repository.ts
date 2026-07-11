import type { ScannedDependency } from '@guardian/dependencies';
import {
  ProjectDependency,
  DependencyScanRun,
  DependencyUpdateRun,
} from '../entities/dependency.entity';

export interface SaveDependencyScanInput {
  projectId: string;
  dependencies: ScannedDependency[];
  scannedAt: Date;
  outdatedCount: number;
}

export interface CreateDependencyUpdateRunInput {
  projectId: string;
  status: 'success' | 'failed';
  packageManager: string | null;
  command: string;
  stdout: string | null;
  stderr: string | null;
  startedAt: Date;
  completedAt: Date | null;
}

export interface ListDependencyHistoryFilter {
  projectId: string;
  page: number;
  limit: number;
}

export interface PaginatedDependencyUpdates {
  runs: DependencyUpdateRun[];
  total: number;
}

export interface DependencyRepository {
  findByProjectId(projectId: string): Promise<ProjectDependency[]>;
  saveScan(input: SaveDependencyScanInput): Promise<DependencyScanRun>;
  listUpdateHistory(filter: ListDependencyHistoryFilter): Promise<PaginatedDependencyUpdates>;
  createUpdateRun(input: CreateDependencyUpdateRunInput): Promise<DependencyUpdateRun>;
  listScanHistory(projectId: string, limit?: number): Promise<DependencyScanRun[]>;
}

export const DEPENDENCY_REPOSITORY = Symbol('DEPENDENCY_REPOSITORY');
