export type GitOperationKind = 'pull' | 'commit' | 'push';
export type GitOperationRunStatus = 'success' | 'failed';

export class GitOperationRun {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly operation: GitOperationKind,
    public readonly status: GitOperationRunStatus,
    public readonly command: string,
    public readonly message: string | null,
    public readonly stdout: string | null,
    public readonly stderr: string | null,
    public readonly exitCode: number | null,
    public readonly startedAt: Date,
    public readonly completedAt: Date | null,
    public readonly durationMs: number | null,
    public readonly createdAt: Date,
  ) {}
}
