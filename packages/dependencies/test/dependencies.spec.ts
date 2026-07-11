import { describe, expect, it } from 'vitest';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { CommandRunner, CommandResult } from '../src';
import {
  DependencyScannerService,
  DependencyUpdaterService,
  parseNpmOutdated,
  parsePnpmOutdated,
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

describe('outdated parsers', () => {
  it('parses pnpm outdated json', () => {
    const entries = parsePnpmOutdated(
      JSON.stringify([
        { name: 'lodash', current: '4.17.20', wanted: '4.17.21', latest: '4.17.21' },
      ]),
    );

    expect(entries).toEqual([
      {
        name: 'lodash',
        current: '4.17.20',
        wanted: '4.17.21',
        latest: '4.17.21',
      },
    ]);
  });

  it('parses npm outdated json', () => {
    const entries = parseNpmOutdated(
      JSON.stringify({
        lodash: { current: '4.17.20', wanted: '4.17.21', latest: '4.17.21' },
      }),
    );

    expect(entries[0]?.name).toBe('lodash');
    expect(entries[0]?.latest).toBe('4.17.21');
  });
});

describe('DependencyScannerService', () => {
  it('merges declared dependencies with outdated command output', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-deps-'));
    await writeFile(
      join(root, 'package.json'),
      JSON.stringify({
        name: 'sample-app',
        dependencies: { lodash: '4.17.20' },
      }),
    );

    const runner = new FakeCommandRunner({
      'pnpm outdated --format json': {
        exitCode: 1,
        stdout: JSON.stringify([
          { name: 'lodash', current: '4.17.20', wanted: '4.17.21', latest: '4.17.21' },
        ]),
        stderr: '',
      },
    });

    const scanner = new DependencyScannerService(runner);
    const result = await scanner.scan(root, { packageManager: 'pnpm' });

    const lodash = result.dependencies.find((dependency) => dependency.name === 'lodash');
    expect(lodash?.isOutdated).toBe(true);
    expect(result.outdatedCount).toBe(1);
  });
});

describe('DependencyUpdaterService', () => {
  it('runs pnpm update for pnpm projects', async () => {
    const runner = new FakeCommandRunner({
      'pnpm update': {
        exitCode: 0,
        stdout: 'Done',
        stderr: '',
      },
    });

    const updater = new DependencyUpdaterService(runner);
    const result = await updater.update(process.cwd(), 'pnpm');

    expect(result.success).toBe(true);
    expect(result.command).toBe('pnpm update');
  });
});
