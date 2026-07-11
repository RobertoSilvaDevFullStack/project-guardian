import { join } from 'node:path';
import type { FilesystemReader } from '../interfaces/filesystem-reader.interface';
import type { PackageJsonReader } from '../interfaces/package-json-reader.interface';
import { analyzePackageJson } from '../package-json/node-package-json.reader';
import { PackageManagerDetector } from '../detection/package-manager.detector';
import type { DiscoveredProject } from '../types';
const DEFAULT_IGNORED_DIRECTORIES = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  'coverage',
  '.turbo',
]);

export interface ProjectDiscoveryOptions {
  maxDepth?: number;
  ignoredDirectories?: ReadonlySet<string>;
}

export class ProjectDiscoveryService {
  constructor(
    private readonly filesystem: FilesystemReader,
    private readonly packageJsonReader: PackageJsonReader,
    private readonly packageManagerDetector: PackageManagerDetector,
  ) {}

  async discover(
    rootPath: string,
    options: ProjectDiscoveryOptions = {},
  ): Promise<DiscoveredProject[]> {
    const maxDepth = options.maxDepth ?? 5;
    const ignored = options.ignoredDirectories ?? DEFAULT_IGNORED_DIRECTORIES;
    const projects: DiscoveredProject[] = [];

    await this.walk(rootPath, 0, maxDepth, ignored, projects);

    return projects.sort((a, b) => a.rootPath.localeCompare(b.rootPath));
  }

  private async walk(
    currentPath: string,
    depth: number,
    maxDepth: number,
    ignored: ReadonlySet<string>,
    projects: DiscoveredProject[],
  ): Promise<void> {
    const packageJsonPath = join(currentPath, 'package.json');
    const hasPackageJson = await this.filesystem.exists(packageJsonPath);

    if (hasPackageJson) {
      const packageJson = await this.packageJsonReader.read(packageJsonPath);
      if (packageJson) {
        const packageManager = await this.packageManagerDetector.detect(currentPath);
        projects.push({
          rootPath: currentPath,
          packageJsonPath,
          packageManager,
          packageJson,
          analysis: analyzePackageJson(packageJson),
        });
      }
    }

    if (depth >= maxDepth) {
      return;
    }

    const entries = await this.filesystem.readDirectory(currentPath);

    for (const entry of entries) {
      if (!entry.isDirectory || ignored.has(entry.name)) {
        continue;
      }

      await this.walk(entry.path, depth + 1, maxDepth, ignored, projects);
    }
  }
}
