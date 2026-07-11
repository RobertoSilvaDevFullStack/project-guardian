import { BuildRun } from '../../domain/entities/build.entity';
import { BuildRunResponseDto } from './dto/builds.dto';

export function toBuildRunResponseDto(build: BuildRun): BuildRunResponseDto {
  return {
    id: build.id,
    projectId: build.projectId,
    status: build.status,
    packageManager: build.packageManager,
    command: build.command,
    scriptName: build.scriptName,
    exitCode: build.exitCode,
    startedAt: build.startedAt,
    completedAt: build.completedAt,
    durationMs: build.durationMs,
    createdAt: build.createdAt,
  };
}
