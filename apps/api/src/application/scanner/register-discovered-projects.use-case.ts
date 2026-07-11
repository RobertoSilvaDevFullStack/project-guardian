import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PackageManager } from '@guardian/shared';
import type { DiscoveredProject, PackageManagerKind } from '@guardian/scanner';
import { Project, PROJECT_REPOSITORY, ProjectRepository } from '../../domain';
import type { AuditActor } from '../../domain/entities/audit-log.entity';
import { slugify } from '../../domain/services/slug.util';
import { RecordAuditLogUseCase } from '../audit/audit-log.use-cases';
import { DiscoverProjectsUseCase } from './discover-projects.use-case';

export interface RegisterDiscoveredProjectsInput {
  workspaceId: string;
  rootPath: string;
  maxDepth?: number;
  actor?: AuditActor;
}

export interface RegisterDiscoveredProjectsResult {
  discovered: number;
  created: number;
  updated: number;
  projects: Project[];
}

function mapPackageManager(kind: PackageManagerKind): PackageManager | null {
  switch (kind) {
    case 'pnpm':
      return PackageManager.PNPM;
    case 'npm':
      return PackageManager.NPM;
    case 'yarn':
      return PackageManager.YARN;
    default:
      return null;
  }
}

function resolveProjectName(discovered: DiscoveredProject): string {
  const rawName = discovered.packageJson.name;
  if (rawName) {
    return rawName.startsWith('@') ? (rawName.split('/').pop() ?? rawName) : rawName;
  }

  const segments = discovered.rootPath.split(/[\\/]/).filter(Boolean);
  return segments[segments.length - 1] ?? 'project';
}

@Injectable()
export class RegisterDiscoveredProjectsUseCase {
  constructor(
    private readonly discoverProjectsUseCase: DiscoverProjectsUseCase,
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    private readonly recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {}

  async execute(input: RegisterDiscoveredProjectsInput): Promise<RegisterDiscoveredProjectsResult> {
    const workspaceExists = await this.projectRepository.workspaceExists(input.workspaceId);

    if (!workspaceExists) {
      throw new NotFoundException('Workspace not found');
    }

    const discovered = await this.discoverProjectsUseCase.execute({
      rootPath: input.rootPath,
      maxDepth: input.maxDepth,
    });

    let created = 0;
    let updated = 0;
    const projects: Project[] = [];

    for (const item of discovered) {
      const name = resolveProjectName(item);
      const packageManager = mapPackageManager(item.packageManager);
      const existing = await this.projectRepository.findByWorkspaceAndLocalPath(
        input.workspaceId,
        item.rootPath,
      );

      if (existing) {
        const project = await this.projectRepository.update(existing.id, {
          name,
          packageManager,
          isActive: true,
        });
        updated += 1;
        projects.push(project);
        continue;
      }

      const slug = await this.resolveUniqueSlug(input.workspaceId, name);
      const project = await this.projectRepository.create({
        workspaceId: input.workspaceId,
        name,
        slug,
        localPath: item.rootPath,
        packageManager,
        isActive: true,
      });
      created += 1;
      projects.push(project);
    }

    if (input.actor) {
      await this.recordAuditLogUseCase.execute({
        userId: input.actor.userId,
        action: 'project_registered',
        result: 'success',
        ipAddress: input.actor.ipAddress,
        message: `Registered ${created} created, ${updated} updated from ${input.rootPath}`,
        metadata: {
          workspaceId: input.workspaceId,
          rootPath: input.rootPath,
          discovered: discovered.length,
          created,
          updated,
        },
      });
    }

    return {
      discovered: discovered.length,
      created,
      updated,
      projects,
    };
  }

  private async resolveUniqueSlug(workspaceId: string, name: string): Promise<string> {
    const baseSlug = slugify(name);

    if (!baseSlug) {
      throw new BadRequestException('Unable to generate project slug from discovered name');
    }

    let candidate = baseSlug;
    let suffix = 2;

    while (await this.projectRepository.findByWorkspaceAndSlug(workspaceId, candidate)) {
      candidate = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    return candidate;
  }
}
