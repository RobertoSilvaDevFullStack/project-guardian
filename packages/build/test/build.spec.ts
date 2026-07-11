import { describe, expect, it } from 'vitest';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { CommandRunner, CommandResult } from '../src';
import {
  BuildRunnerService,
  BuildScriptDetector,
  resolveBuildCommand,
} from '../src';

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

describe('resolveBuildCommand', () => {
  it('resolves pnpm build command', () => {
    expect(resolveBuildCommand('pnpm', 'build')).toEqual({
      command: 'pnpm',
      args: ['run', 'build'],
    });
  });

  it('resolves yarn build command', () => {
    expect(resolveBuildCommand('yarn', 'build')).toEqual({
      command: 'yarn',
      args: ['build'],
    });
  });
});

describe('BuildScriptDetector', () => {
  it('detects build script from package.json', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-build-'));
    await writeFile(
      join(root, 'package.json'),
      JSON.stringify({ scripts: { build: 'tsc -p tsconfig.json' } }),
    );

    const detector = new BuildScriptDetector();
    const script = await detector.detect(root);

    expect(script).toEqual({
      scriptName: 'build',
      scriptCommand: 'tsc -p tsconfig.json',
    });
  });

  it('returns null when build script is missing', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-build-'));
    await writeFile(join(root, 'package.json'), JSON.stringify({ scripts: { dev: 'next dev' } }));

    const detector = new BuildScriptDetector();
    expect(await detector.detect(root)).toBeNull();
  });
});

describe('BuildRunnerService', () => {
  it('runs detected build script', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-build-'));
    await writeFile(
      join(root, 'package.json'),
      JSON.stringify({ scripts: { build: 'echo build-ok' } }),
    );
    await writeFile(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: 9\n');

    const runner = new FakeCommandRunner({
      'pnpm run build': {
        exitCode: 0,
        stdout: 'build-ok',
        stderr: '',
      },
    });

    const service = new BuildRunnerService(runner);
    const result = await service.run(root, { packageManager: 'pnpm' });

    expect(result.success).toBe(true);
    expect(result.command).toBe('pnpm run build');
    expect(result.stdout).toBe('build-ok');
    expect(result.durationMs).toBeGreaterThanOrEqual(0);
  });
});
