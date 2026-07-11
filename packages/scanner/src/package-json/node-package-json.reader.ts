import type { FilesystemReader } from '../interfaces/filesystem-reader.interface';
import type { PackageJsonReader } from '../interfaces/package-json-reader.interface';
import {
  detectFramework,
  detectNodeVersion,
  detectPackageManagerField,
} from '../analysis/project-analysis';
import type { PackageJsonSummary, ProjectAnalysis } from '../types';

export class NodePackageJsonReader implements PackageJsonReader {
  constructor(private readonly filesystem: FilesystemReader) {}

  async read(packageJsonPath: string): Promise<PackageJsonSummary | null> {
    const exists = await this.filesystem.exists(packageJsonPath);
    if (!exists) {
      return null;
    }

    const raw = await this.filesystem.readFile(packageJsonPath);

    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      return {
        name: typeof parsed.name === 'string' ? parsed.name : undefined,
        version: typeof parsed.version === 'string' ? parsed.version : undefined,
        private: typeof parsed.private === 'boolean' ? parsed.private : undefined,
        packageManager:
          typeof parsed.packageManager === 'string' ? parsed.packageManager : undefined,
        engines:
          parsed.engines && typeof parsed.engines === 'object'
            ? {
                node:
                  typeof (parsed.engines as Record<string, unknown>).node === 'string'
                    ? ((parsed.engines as Record<string, unknown>).node as string)
                    : undefined,
              }
            : undefined,
        dependencies: this.readDependencyMap(parsed.dependencies),
        devDependencies: this.readDependencyMap(parsed.devDependencies),
      };
    } catch {
      return null;
    }
  }

  private readDependencyMap(value: unknown): Record<string, string> | undefined {
    if (!value || typeof value !== 'object') {
      return undefined;
    }

    const entries = Object.entries(value as Record<string, unknown>).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    );

    return entries.length > 0 ? Object.fromEntries(entries) : undefined;
  }
}

export function analyzePackageJson(pkg: PackageJsonSummary): ProjectAnalysis {
  return {
    framework: detectFramework(pkg),
    nodeVersion: detectNodeVersion(pkg),
    packageManagerField: detectPackageManagerField(pkg),
  };
}
