import { Project } from '../../domain';
import { ProjectResponseDto } from './dto/projects.dto';

export function toProjectResponseDto(project: Project): ProjectResponseDto {
  return {
    id: project.id,
    workspaceId: project.workspaceId,
    name: project.name,
    slug: project.slug,
    localPath: project.localPath,
    repositoryUrl: project.repositoryUrl,
    packageManager: project.packageManager,
    isActive: project.isActive,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}
