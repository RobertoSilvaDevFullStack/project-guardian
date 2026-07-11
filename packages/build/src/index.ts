export type { BuildExecutionResult, BuildScriptInfo } from './types';
export type { CommandResult, CommandRunner } from './interfaces/command-runner.interface';
export { NodeCommandRunner } from './execution/node-command.runner';
export {
  BuildScriptDetector,
  resolveBuildCommand,
} from './detection/build-script.detector';
export { BuildRunnerService, type BuildRunnerOptions } from './runner/build-runner.service';

import { NodeCommandRunner } from './execution/node-command.runner';
import { BuildRunnerService } from './runner/build-runner.service';

export function createBuildRunnerService(): BuildRunnerService {
  return new BuildRunnerService(new NodeCommandRunner());
}
