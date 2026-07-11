import type { PackageManagerKind } from '@guardian/scanner';

export type DependencyKind = 'production' | 'development';

export interface DeclaredDependency {
  name: string;
  declaredVersion: string;
  kind: DependencyKind;
}

export interface ScannedDependency extends DeclaredDependency {
  currentVersion: string | null;
  wantedVersion: string | null;
  latestVersion: string | null;
  isOutdated: boolean;
}

export interface DependencyScanResult {
  projectPath: string;
  packageManager: PackageManagerKind;
  dependencies: ScannedDependency[];
  outdatedCount: number;
  scannedAt: Date;
}

export interface DependencyUpdateResult {
  projectPath: string;
  packageManager: PackageManagerKind;
  command: string;
  exitCode: number;
  stdout: string;
  stderr: string;
  success: boolean;
  completedAt: Date;
}

export interface OutdatedEntry {
  name: string;
  current: string | null;
  wanted: string | null;
  latest: string | null;
}
