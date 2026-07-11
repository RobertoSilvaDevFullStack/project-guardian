export type DependencyKind = 'production' | 'development';

export class ProjectDependency {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly name: string,
    public readonly declaredVersion: string,
    public readonly currentVersion: string | null,
    public readonly wantedVersion: string | null,
    public readonly latestVersion: string | null,
    public readonly type: DependencyKind,
    public readonly isOutdated: boolean,
    public readonly scannedAt: Date,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}

export type DependencyUpdateStatus = 'success' | 'failed';

export class DependencyUpdateRun {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly status: DependencyUpdateStatus,
    public readonly packageManager: string | null,
    public readonly command: string,
    public readonly stdout: string | null,
    public readonly stderr: string | null,
    public readonly startedAt: Date,
    public readonly completedAt: Date | null,
    public readonly createdAt: Date,
  ) {}
}

export class DependencyScanRun {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly totalCount: number,
    public readonly outdatedCount: number,
    public readonly scannedAt: Date,
    public readonly createdAt: Date,
  ) {}
}
