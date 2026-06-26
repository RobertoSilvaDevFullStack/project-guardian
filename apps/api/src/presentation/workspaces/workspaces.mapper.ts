import { Workspace } from '../../domain';
import { WorkspaceResponseDto } from './dto/workspaces.dto';

export function toWorkspaceResponseDto(workspace: Workspace): WorkspaceResponseDto {
  return {
    id: workspace.id,
    name: workspace.name,
    slug: workspace.slug,
    description: workspace.description,
    createdAt: workspace.createdAt,
    updatedAt: workspace.updatedAt,
  };
}
