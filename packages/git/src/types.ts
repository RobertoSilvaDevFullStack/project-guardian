export type GitOperationKind = 'pull' | 'commit' | 'push';

export interface GitCommandResult {
  command: string;
  exitCode: number;
  stdout: string;
  stderr: string;
  success: boolean;
}

export interface GitOperationResult extends GitCommandResult {
  projectPath: string;
  operation: GitOperationKind;
  commitMessage?: string;
  startedAt: Date;
  completedAt: Date;
  durationMs: number;
}
