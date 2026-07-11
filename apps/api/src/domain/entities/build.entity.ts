export type BuildRunStatus = 'success' | 'failed';

export class BuildRun {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly status: BuildRunStatus,
    public readonly packageManager: string | null,
    public readonly command: string,
    public readonly scriptName: string,
    public readonly stdout: string | null,
    public readonly stderr: string | null,
    public readonly exitCode: number | null,
    public readonly startedAt: Date,
    public readonly completedAt: Date | null,
    public readonly durationMs: number | null,
    public readonly createdAt: Date,
  ) {}
}

export interface BuildLogs {
  stdout: string | null;
  stderr: string | null;
}
