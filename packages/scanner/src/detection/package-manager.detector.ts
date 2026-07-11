import { join } from 'node:path';
import type { FilesystemReader } from '../interfaces/filesystem-reader.interface';
import type { PackageManagerKind } from '../types';

const LOCKFILES: ReadonlyArray<{ file: string; manager: PackageManagerKind }> = [
  { file: 'pnpm-lock.yaml', manager: 'pnpm' },
  { file: 'package-lock.json', manager: 'npm' },
  { file: 'yarn.lock', manager: 'yarn' },
];

export class PackageManagerDetector {
  constructor(private readonly filesystem: FilesystemReader) {}

  async detect(projectRoot: string): Promise<PackageManagerKind> {
    for (const { file, manager } of LOCKFILES) {
      if (await this.filesystem.exists(join(projectRoot, file))) {
        return manager;
      }
    }

    return 'unknown';
  }
}
