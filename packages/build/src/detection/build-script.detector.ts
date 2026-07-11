import { join } from 'node:path';
import {
  NodeFilesystemReader,
  NodePackageJsonReader,
  type PackageManagerKind,
} from '@guardian/scanner';
import type { BuildScriptInfo } from '../types';

export class BuildScriptDetector {
  private readonly filesystem = new NodeFilesystemReader();
  private readonly packageJsonReader = new NodePackageJsonReader(this.filesystem);

  async detect(projectPath: string, scriptName = 'build'): Promise<BuildScriptInfo | null> {
    const packageJsonPath = join(projectPath, 'package.json');
    const packageJson = await this.packageJsonReader.read(packageJsonPath);

    if (!packageJson) {
      return null;
    }

    const scripts = await this.readScripts(packageJsonPath);
    const scriptCommand = scripts?.[scriptName];

    if (!scriptCommand || scriptCommand.trim().length === 0) {
      return null;
    }

    return {
      scriptName,
      scriptCommand: scriptCommand.trim(),
    };
  }

  private async readScripts(packageJsonPath: string): Promise<Record<string, string> | null> {
    const exists = await this.filesystem.exists(packageJsonPath);
    if (!exists) {
      return null;
    }

    const raw = await this.filesystem.readFile(packageJsonPath);

    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (!parsed.scripts || typeof parsed.scripts !== 'object') {
        return null;
      }

      const entries = Object.entries(parsed.scripts as Record<string, unknown>).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string',
      );

      return entries.length > 0 ? Object.fromEntries(entries) : null;
    } catch {
      return null;
    }
  }
}

export function resolveBuildCommand(
  packageManager: PackageManagerKind,
  scriptName: string,
): { command: string; args: string[] } {
  switch (packageManager) {
    case 'pnpm':
      return { command: 'pnpm', args: ['run', scriptName] };
    case 'npm':
      return { command: 'npm', args: ['run', scriptName] };
    case 'yarn':
      return { command: 'yarn', args: [scriptName] };
    default:
      return { command: 'pnpm', args: ['run', scriptName] };
  }
}
