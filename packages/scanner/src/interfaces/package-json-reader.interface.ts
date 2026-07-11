import type { PackageJsonSummary } from '../types';

export interface PackageJsonReader {
  read(packageJsonPath: string): Promise<PackageJsonSummary | null>;
}
