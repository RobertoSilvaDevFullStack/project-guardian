export type PackageManagerKind = 'pnpm' | 'npm' | 'yarn' | 'unknown';

export type DetectedFramework = 'nextjs' | 'nestjs' | 'react' | 'express' | 'unknown';

export interface PackageJsonSummary {
  name?: string;
  version?: string;
  private?: boolean;
  engines?: {
    node?: string;
  };
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  packageManager?: string;
}

export interface ProjectAnalysis {
  framework: DetectedFramework;
  nodeVersion: string | null;
  packageManagerField: string | null;
}

export interface DiscoveredProject {
  rootPath: string;
  packageJsonPath: string;
  packageManager: PackageManagerKind;
  packageJson: PackageJsonSummary;
  analysis: ProjectAnalysis;
}
