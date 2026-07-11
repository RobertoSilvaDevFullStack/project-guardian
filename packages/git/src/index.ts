export type { GitCommandResult, GitOperationKind, GitOperationResult } from './types';
export type { CommandResult, CommandRunner } from './interfaces/command-runner.interface';
export { NodeCommandRunner } from './execution/node-command.runner';
export { GitOperationService } from './git/git-operation.service';

import { NodeCommandRunner } from './execution/node-command.runner';
import { GitOperationService } from './git/git-operation.service';

export function createGitOperationService(): GitOperationService {
  return new GitOperationService(new NodeCommandRunner());
}
