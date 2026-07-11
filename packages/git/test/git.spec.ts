import { describe, expect, it } from 'vitest';
import type { CommandRunner, CommandResult } from '../src';
import { GitOperationService } from '../src';

class FakeCommandRunner implements CommandRunner {
  constructor(private readonly responses: Record<string, CommandResult>) {}

  async run(command: string, args: string[], _cwd: string): Promise<CommandResult> {
    const key = [command, ...args].join(' ');
    return (
      this.responses[key] ?? {
        exitCode: 0,
        stdout: '',
        stderr: '',
      }
    );
  }
}

describe('GitOperationService', () => {
  it('runs git pull in repository', async () => {
    const runner = new FakeCommandRunner({
      'git rev-parse --is-inside-work-tree': { exitCode: 0, stdout: 'true\n', stderr: '' },
      'git pull': { exitCode: 0, stdout: 'Already up to date.\n', stderr: '' },
    });

    const service = new GitOperationService(runner);
    const result = await service.pull('/tmp/project');

    expect(result.success).toBe(true);
    expect(result.operation).toBe('pull');
    expect(result.command).toBe('git pull');
  });

  it('runs git add and commit with message', async () => {
    const runner = new FakeCommandRunner({
      'git rev-parse --is-inside-work-tree': { exitCode: 0, stdout: 'true\n', stderr: '' },
      'git add -A': { exitCode: 0, stdout: '', stderr: '' },
      'git commit -m chore: update': {
        exitCode: 0,
        stdout: '[main abc123] chore: update\n',
        stderr: '',
      },
    });

    const service = new GitOperationService(runner);
    const result = await service.commit('/tmp/project', 'chore: update');

    expect(result.success).toBe(true);
    expect(result.operation).toBe('commit');
    expect(result.commitMessage).toBe('chore: update');
  });

  it('rejects non-git directories', async () => {
    const runner = new FakeCommandRunner({
      'git rev-parse --is-inside-work-tree': {
        exitCode: 128,
        stdout: '',
        stderr: 'not a git repository',
      },
    });

    const service = new GitOperationService(runner);

    await expect(service.pull('/tmp/project')).rejects.toThrow('not a Git repository');
  });
});
