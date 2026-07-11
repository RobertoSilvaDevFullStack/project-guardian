export type {
  DetectedFramework,
  DiscoveredProject,
  PackageJsonSummary,
  PackageManagerKind,
  ProjectAnalysis,
} from './types';
export type { DirectoryEntry, FilesystemReader } from './interfaces/filesystem-reader.interface';
export type { PackageJsonReader } from './interfaces/package-json-reader.interface';
export { NodeFilesystemReader } from './filesystem/node-filesystem.reader';
export { NodePackageJsonReader } from './package-json/node-package-json.reader';
export { PackageManagerDetector } from './detection/package-manager.detector';
export {
  detectFramework,
  detectNodeVersion,
  detectPackageManagerField,
} from './analysis/project-analysis';
export { analyzePackageJson } from './package-json/node-package-json.reader';
export {
  ProjectDiscoveryService,
  type ProjectDiscoveryOptions,
} from './discovery/project-discovery.service';

import { NodeFilesystemReader } from './filesystem/node-filesystem.reader';
import { NodePackageJsonReader } from './package-json/node-package-json.reader';
import { PackageManagerDetector } from './detection/package-manager.detector';
import { ProjectDiscoveryService } from './discovery/project-discovery.service';

export function createProjectDiscoveryService(): ProjectDiscoveryService {
  const filesystem = new NodeFilesystemReader();
  const packageJsonReader = new NodePackageJsonReader(filesystem);
  const packageManagerDetector = new PackageManagerDetector(filesystem);

  return new ProjectDiscoveryService(filesystem, packageJsonReader, packageManagerDetector);
}
