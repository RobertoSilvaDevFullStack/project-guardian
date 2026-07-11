export type {
  DeclaredDependency,
  DependencyKind,
  DependencyScanResult,
  DependencyUpdateResult,
  OutdatedEntry,
  ScannedDependency,
} from './types';
export type { CommandResult, CommandRunner } from './interfaces/command-runner.interface';
export { NodeCommandRunner } from './execution/node-command.runner';
export { parseNpmOutdated, parsePnpmOutdated } from './parsers/outdated.parser';
export {
  DependencyScannerService,
  type DependencyScannerOptions,
} from './scan/dependency-scanner.service';
export { DependencyUpdaterService } from './update/dependency-updater.service';

import { NodeCommandRunner } from './execution/node-command.runner';
import { DependencyScannerService } from './scan/dependency-scanner.service';
import { DependencyUpdaterService } from './update/dependency-updater.service';

export function createDependencyScannerService(): DependencyScannerService {
  return new DependencyScannerService(new NodeCommandRunner());
}

export function createDependencyUpdaterService(): DependencyUpdaterService {
  return new DependencyUpdaterService(new NodeCommandRunner());
}
