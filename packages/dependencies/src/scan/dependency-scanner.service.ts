import { join } from 'node:path';
import {
  NodeFilesystemReader,
  NodePackageJsonReader,
  PackageManagerDetector,
  type PackageManagerKind,
} from '@guardian/scanner';
import type { CommandRunner } from '../interfaces/command-runner.interface';
import { parseNpmOutdated, parsePnpmOutdated } from '../parsers/outdated.parser';
import type {
  DeclaredDependency,
  DependencyScanResult,
  OutdatedEntry,
  ScannedDependency,
} from '../types';

export interface DependencyScannerOptions {
  packageManager?: PackageManagerKind;
}

function collectDeclaredDependencies(
  dependencies: Record<string, string> | undefined,
  kind: DeclaredDependency['kind'],
): DeclaredDependency[] {
  if (!dependencies) {
    return [];
  }

  return Object.entries(dependencies).map(([name, declaredVersion]) => ({
    name,
    declaredVersion,
    kind,
  }));
}

function mergeDependencies(
  declared: DeclaredDependency[],
  outdatedMap: Map<string, OutdatedEntry>,
): ScannedDependency[] {
  return declared.map((dependency) => {
    const outdated = outdatedMap.get(dependency.name);
    const currentVersion = outdated?.current ?? dependency.declaredVersion;
    const wantedVersion = outdated?.wanted ?? dependency.declaredVersion;
    const latestVersion = outdated?.latest ?? wantedVersion;
    const isOutdated =
      Boolean(outdated) &&
      Boolean(latestVersion) &&
      Boolean(currentVersion) &&
      latestVersion !== currentVersion;

    return {
      ...dependency,
      currentVersion,
      wantedVersion,
      latestVersion,
      isOutdated,
    };
  });
}

export class DependencyScannerService {
  private readonly filesystem = new NodeFilesystemReader();
  private readonly packageJsonReader = new NodePackageJsonReader(this.filesystem);
  private readonly packageManagerDetector = new PackageManagerDetector(this.filesystem);

  constructor(private readonly commandRunner: CommandRunner) {}

  async scan(
    projectPath: string,
    options: DependencyScannerOptions = {},
  ): Promise<DependencyScanResult> {
    const packageJsonPath = join(projectPath, 'package.json');
    const packageJson = await this.packageJsonReader.read(packageJsonPath);

    if (!packageJson) {
      throw new Error(`package.json not found at ${packageJsonPath}`);
    }

    const packageManager =
      options.packageManager && options.packageManager !== 'unknown'
        ? options.packageManager
        : await this.packageManagerDetector.detect(projectPath);

    const declared = [
      ...collectDeclaredDependencies(packageJson.dependencies, 'production'),
      ...collectDeclaredDependencies(packageJson.devDependencies, 'development'),
    ];

    const outdatedMap = await this.fetchOutdatedMap(projectPath, packageManager);
    const dependencies = mergeDependencies(declared, outdatedMap);
    const outdatedCount = dependencies.filter((dependency) => dependency.isOutdated).length;

    return {
      projectPath,
      packageManager,
      dependencies,
      outdatedCount,
      scannedAt: new Date(),
    };
  }

  private async fetchOutdatedMap(
    projectPath: string,
    packageManager: PackageManagerKind,
  ): Promise<Map<string, OutdatedEntry>> {
    const entries = await this.runOutdatedCommand(projectPath, packageManager);
    return new Map(entries.map((entry) => [entry.name, entry]));
  }

  private async runOutdatedCommand(
    projectPath: string,
    packageManager: PackageManagerKind,
  ): Promise<OutdatedEntry[]> {
    switch (packageManager) {
      case 'pnpm': {
        const result = await this.commandRunner.run(
          'pnpm',
          ['outdated', '--format', 'json'],
          projectPath,
        );
        if (!result.stdout.trim()) {
          return [];
        }

        return parsePnpmOutdated(result.stdout);
      }
      case 'npm': {
        const result = await this.commandRunner.run('npm', ['outdated', '--json'], projectPath);
        if (!result.stdout.trim()) {
          return [];
        }

        return parseNpmOutdated(result.stdout);
      }
      case 'yarn': {
        const result = await this.commandRunner.run('yarn', ['outdated', '--json'], projectPath);
        if (!result.stdout.trim()) {
          return [];
        }

        return parseNpmOutdated(result.stdout);
      }
      default: {
        const result = await this.commandRunner.run(
          'pnpm',
          ['outdated', '--format', 'json'],
          projectPath,
        );
        if (result.stdout.trim()) {
          return parsePnpmOutdated(result.stdout);
        }

        const npmResult = await this.commandRunner.run('npm', ['outdated', '--json'], projectPath);
        return npmResult.stdout.trim() ? parseNpmOutdated(npmResult.stdout) : [];
      }
    }
  }
}
