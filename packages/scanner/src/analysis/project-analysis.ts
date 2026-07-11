import type { DetectedFramework, PackageJsonSummary } from '../types';

function collectDependencies(pkg: PackageJsonSummary): Record<string, string> {
  return {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  };
}

export function detectFramework(pkg: PackageJsonSummary): DetectedFramework {
  const deps = collectDependencies(pkg);

  if (deps.next) {
    return 'nextjs';
  }

  if (deps['@nestjs/core']) {
    return 'nestjs';
  }

  if (deps.react) {
    return 'react';
  }

  if (deps.express) {
    return 'express';
  }

  return 'unknown';
}

export function detectNodeVersion(pkg: PackageJsonSummary): string | null {
  const nodeVersion = pkg.engines?.node?.trim();
  return nodeVersion && nodeVersion.length > 0 ? nodeVersion : null;
}

export function detectPackageManagerField(pkg: PackageJsonSummary): string | null {
  const value = pkg.packageManager?.trim();
  return value && value.length > 0 ? value : null;
}
