import { describe, expect, it } from 'vitest';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  NodeFilesystemReader,
  NodePackageJsonReader,
  PackageManagerDetector,
  ProjectDiscoveryService,
  detectFramework,
  detectNodeVersion,
  detectPackageManagerField,
} from '../src';
describe('PackageManagerDetector', () => {
  it('detects pnpm from pnpm-lock.yaml', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-scanner-'));
    await writeFile(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: 9\n');

    const filesystem = new NodeFilesystemReader();
    const detector = new PackageManagerDetector(filesystem);

    expect(await detector.detect(root)).toBe('pnpm');
  });

  it('detects npm from package-lock.json', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-scanner-'));
    await writeFile(join(root, 'package-lock.json'), '{}');

    const filesystem = new NodeFilesystemReader();
    const detector = new PackageManagerDetector(filesystem);

    expect(await detector.detect(root)).toBe('npm');
  });

  it('detects yarn from yarn.lock', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-scanner-'));
    await writeFile(join(root, 'yarn.lock'), '# yarn lockfile v1\n');

    const filesystem = new NodeFilesystemReader();
    const detector = new PackageManagerDetector(filesystem);

    expect(await detector.detect(root)).toBe('yarn');
  });

  it('returns unknown when no lockfile exists', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-scanner-'));

    const filesystem = new NodeFilesystemReader();
    const detector = new PackageManagerDetector(filesystem);

    expect(await detector.detect(root)).toBe('unknown');
  });
});

describe('ProjectDiscoveryService', () => {
  it('discovers nested projects and reads package.json metadata', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-scanner-'));
    const appsDir = join(root, 'apps');
    const apiDir = join(appsDir, 'api');

    await mkdir(apiDir, { recursive: true });
    await writeFile(
      join(apiDir, 'package.json'),
      JSON.stringify({ name: '@guardian/api', version: '0.1.0', private: true }),
    );
    await writeFile(join(apiDir, 'pnpm-lock.yaml'), 'lockfileVersion: 9\n');

    const filesystem = new NodeFilesystemReader();
    const packageJsonReader = new NodePackageJsonReader(filesystem);
    const packageManagerDetector = new PackageManagerDetector(filesystem);
    const discovery = new ProjectDiscoveryService(
      filesystem,
      packageJsonReader,
      packageManagerDetector,
    );

    const projects = await discovery.discover(root, { maxDepth: 4 });

    expect(projects).toHaveLength(1);
    expect(projects[0]?.rootPath).toBe(apiDir);
    expect(projects[0]?.packageJson.name).toBe('@guardian/api');
    expect(projects[0]?.packageManager).toBe('pnpm');
    expect(projects[0]?.analysis.framework).toBe('unknown');
  });

  it('skips node_modules directories', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-scanner-'));
    const nodeModulesDir = join(root, 'node_modules', 'fake-pkg');

    await mkdir(nodeModulesDir, { recursive: true });
    await writeFile(
      join(nodeModulesDir, 'package.json'),
      JSON.stringify({ name: 'fake-pkg', version: '1.0.0' }),
    );

    const filesystem = new NodeFilesystemReader();
    const packageJsonReader = new NodePackageJsonReader(filesystem);
    const packageManagerDetector = new PackageManagerDetector(filesystem);
    const discovery = new ProjectDiscoveryService(
      filesystem,
      packageJsonReader,
      packageManagerDetector,
    );

    const projects = await discovery.discover(root);

    expect(projects).toHaveLength(0);
  });
});

describe('ProjectAnalysis', () => {
  it('detects Next.js framework', () => {
    expect(detectFramework({ dependencies: { next: '15.0.0' } })).toBe('nextjs');
  });

  it('detects NestJS framework', () => {
    expect(detectFramework({ dependencies: { '@nestjs/core': '11.0.0' } })).toBe('nestjs');
  });

  it('detects React framework', () => {
    expect(detectFramework({ dependencies: { react: '19.0.0' } })).toBe('react');
  });

  it('detects Express framework', () => {
    expect(detectFramework({ dependencies: { express: '4.21.0' } })).toBe('express');
  });

  it('detects node version from engines', () => {
    expect(detectNodeVersion({ engines: { node: '>=20.0.0' } })).toBe('>=20.0.0');
    expect(detectNodeVersion({})).toBeNull();
  });

  it('detects packageManager field', () => {
    expect(detectPackageManagerField({ packageManager: 'pnpm@9.0.0' })).toBe('pnpm@9.0.0');
    expect(detectPackageManagerField({})).toBeNull();
  });

  it('includes analysis in discovery results', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-scanner-'));
    await writeFile(
      join(root, 'package.json'),
      JSON.stringify({
        name: 'web-app',
        engines: { node: '>=20' },
        packageManager: 'pnpm@9.0.0',
        dependencies: { next: '15.0.0' },
      }),
    );

    const filesystem = new NodeFilesystemReader();
    const packageJsonReader = new NodePackageJsonReader(filesystem);
    const packageManagerDetector = new PackageManagerDetector(filesystem);
    const discovery = new ProjectDiscoveryService(
      filesystem,
      packageJsonReader,
      packageManagerDetector,
    );

    const projects = await discovery.discover(root);

    expect(projects).toHaveLength(1);
    expect(projects[0]?.analysis).toEqual({
      framework: 'nextjs',
      nodeVersion: '>=20',
      packageManagerField: 'pnpm@9.0.0',
    });
  });
});

describe('NodePackageJsonReader', () => {
  it('returns null for invalid JSON', async () => {
    const root = await mkdtemp(join(tmpdir(), 'guardian-scanner-'));
    const packageJsonPath = join(root, 'package.json');
    await writeFile(packageJsonPath, '{ invalid');

    const filesystem = new NodeFilesystemReader();
    const reader = new NodePackageJsonReader(filesystem);

    expect(await reader.read(packageJsonPath)).toBeNull();
  });
});
