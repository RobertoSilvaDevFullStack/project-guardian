import type { PackageManagerKind } from '@guardian/scanner';

export interface BuildScriptInfo {
  scriptName: string;
  scriptCommand: string;
}

export interface BuildExecutionResult {
  projectPath: string;
  packageManager: PackageManagerKind;
  command: string;
  scriptName: string;
  exitCode: number;
  stdout: string;
  stderr: string;
  success: boolean;
  startedAt: Date;
  completedAt: Date;
  durationMs: number;
}
