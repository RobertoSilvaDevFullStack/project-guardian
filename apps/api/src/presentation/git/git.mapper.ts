import { GitOperationRun } from '../../domain/entities/git.entity';
import { GitOperationResponseDto } from './dto/git.dto';

export function toGitOperationResponseDto(operation: GitOperationRun): GitOperationResponseDto {
  return {
    id: operation.id,
    projectId: operation.projectId,
    operation: operation.operation,
    status: operation.status,
    command: operation.command,
    message: operation.message,
    exitCode: operation.exitCode,
    startedAt: operation.startedAt,
    completedAt: operation.completedAt,
    durationMs: operation.durationMs,
    createdAt: operation.createdAt,
  };
}
