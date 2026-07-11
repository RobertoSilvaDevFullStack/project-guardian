import {
  NodeFilesystemReader,
  PackageManagerDetector,
  type PackageManagerKind,
} from '@guardian/scanner';
import type { CommandRunner } from '../interfaces/command-runner.interface';
import { BuildScriptDetector, resolveBuildCommand } from '../detection/build-script.detector';
import type { BuildExecutionResult } from '../types';

export interface BuildRunnerOptions {
  packageManager?: PackageManagerKind;
  scriptName?: string;
}

export class BuildRunnerService {
  private readonly filesystem = new NodeFilesystemReader();
  private readonly packageManagerDetector = new PackageManagerDetector(this.filesystem);
  private readonly buildScriptDetector = new BuildScriptDetector();

  constructor(private readonly commandRunner: CommandRunner) {}

  async run(projectPath: string, options: BuildRunnerOptions = {}): Promise<BuildExecutionResult> {
    const scriptName = options.scriptName ?? 'build';
    const script = await this.buildScriptDetector.detect(projectPath, scriptName);

    if (!script) {
      throw new Error(`Build script "${scriptName}" not found in package.json`);
    }

    const packageManager =
      options.packageManager && options.packageManager !== 'unknown'
        ? options.packageManager
        : await this.packageManagerDetector.detect(projectPath);

    const { command, args } = resolveBuildCommand(packageManager, script.scriptName);
    const startedAt = new Date();
    const result = await this.commandRunner.run(command, args, projectPath);
    const completedAt = new Date();

    return {
      projectPath,
      packageManager,
      command: [command, ...args].join(' '),
      scriptName: script.scriptName,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
      success: result.exitCode === 0,
      startedAt,
      completedAt,
      durationMs: completedAt.getTime() - startedAt.getTime(),
    };
  }
}
