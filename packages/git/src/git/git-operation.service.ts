import type { CommandRunner } from '../interfaces/command-runner.interface';
import type { GitCommandResult, GitOperationKind, GitOperationResult } from '../types';

function buildResult(
  projectPath: string,
  operation: GitOperationKind,
  command: string,
  result: GitCommandResult,
  startedAt: Date,
  commitMessage?: string,
): GitOperationResult {
  const completedAt = new Date();

  return {
    projectPath,
    operation,
    command,
    exitCode: result.exitCode,
    stdout: result.stdout,
    stderr: result.stderr,
    success: result.success,
    commitMessage,
    startedAt,
    completedAt,
    durationMs: completedAt.getTime() - startedAt.getTime(),
  };
}

async function runGit(
  runner: CommandRunner,
  projectPath: string,
  args: string[],
): Promise<GitCommandResult> {
  const result = await runner.run('git', args, projectPath);

  return {
    command: ['git', ...args].join(' '),
    exitCode: result.exitCode,
    stdout: result.stdout,
    stderr: result.stderr,
    success: result.exitCode === 0,
  };
}

export class GitOperationService {
  constructor(private readonly commandRunner: CommandRunner) {}

  async ensureRepository(projectPath: string): Promise<void> {
    const result = await runGit(this.commandRunner, projectPath, [
      'rev-parse',
      '--is-inside-work-tree',
    ]);

    if (!result.success || result.stdout.trim() !== 'true') {
      throw new Error('Project path is not a Git repository');
    }
  }

  async pull(projectPath: string): Promise<GitOperationResult> {
    await this.ensureRepository(projectPath);
    const startedAt = new Date();
    const result = await runGit(this.commandRunner, projectPath, ['pull']);

    return buildResult(projectPath, 'pull', result.command, result, startedAt);
  }

  async commit(projectPath: string, message: string): Promise<GitOperationResult> {
    await this.ensureRepository(projectPath);
    const startedAt = new Date();

    const addResult = await runGit(this.commandRunner, projectPath, ['add', '-A']);
    if (!addResult.success) {
      return buildResult(projectPath, 'commit', addResult.command, addResult, startedAt, message);
    }

    const commitResult = await runGit(this.commandRunner, projectPath, ['commit', '-m', message]);

    return buildResult(
      projectPath,
      'commit',
      `${addResult.command} && ${commitResult.command}`,
      commitResult,
      startedAt,
      message,
    );
  }

  async push(projectPath: string): Promise<GitOperationResult> {
    await this.ensureRepository(projectPath);
    const startedAt = new Date();
    const result = await runGit(this.commandRunner, projectPath, ['push']);

    return buildResult(projectPath, 'push', result.command, result, startedAt);
  }
}
