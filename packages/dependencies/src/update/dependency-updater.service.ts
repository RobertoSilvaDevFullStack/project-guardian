import type { PackageManagerKind } from '@guardian/scanner';
import type { CommandRunner } from '../interfaces/command-runner.interface';
import type { DependencyUpdateResult } from '../types';

function resolveUpdateCommand(packageManager: PackageManagerKind): {
  command: string;
  args: string[];
} {
  switch (packageManager) {
    case 'pnpm':
      return { command: 'pnpm', args: ['update'] };
    case 'npm':
      return { command: 'npm', args: ['update'] };
    case 'yarn':
      return { command: 'yarn', args: ['upgrade'] };
    default:
      return { command: 'pnpm', args: ['update'] };
  }
}

export class DependencyUpdaterService {
  constructor(private readonly commandRunner: CommandRunner) {}

  async update(
    projectPath: string,
    packageManager: PackageManagerKind,
  ): Promise<DependencyUpdateResult> {
    const { command, args } = resolveUpdateCommand(packageManager);
    const result = await this.commandRunner.run(command, args, projectPath);

    return {
      projectPath,
      packageManager,
      command: [command, ...args].join(' '),
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
      success: result.exitCode === 0,
      completedAt: new Date(),
    };
  }
}
