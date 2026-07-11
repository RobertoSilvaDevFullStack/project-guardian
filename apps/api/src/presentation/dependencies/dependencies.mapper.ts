import {
  DependencyScanRun,
  DependencyUpdateRun,
  ProjectDependency,
} from '../../domain/entities/dependency.entity';
import {
  DependencyScanRunResponseDto,
  DependencyUpdateRunResponseDto,
  ProjectDependencyResponseDto,
} from './dto/dependencies.dto';

export function toProjectDependencyResponseDto(
  dependency: ProjectDependency,
): ProjectDependencyResponseDto {
  return {
    id: dependency.id,
    projectId: dependency.projectId,
    name: dependency.name,
    declaredVersion: dependency.declaredVersion,
    currentVersion: dependency.currentVersion,
    wantedVersion: dependency.wantedVersion,
    latestVersion: dependency.latestVersion,
    type: dependency.type,
    isOutdated: dependency.isOutdated,
    scannedAt: dependency.scannedAt,
  };
}

export function toDependencyScanRunResponseDto(
  scanRun: DependencyScanRun,
): DependencyScanRunResponseDto {
  return {
    id: scanRun.id,
    projectId: scanRun.projectId,
    totalCount: scanRun.totalCount,
    outdatedCount: scanRun.outdatedCount,
    scannedAt: scanRun.scannedAt,
  };
}

export function toDependencyUpdateRunResponseDto(
  run: DependencyUpdateRun,
): DependencyUpdateRunResponseDto {
  return {
    id: run.id,
    projectId: run.projectId,
    status: run.status,
    packageManager: run.packageManager,
    command: run.command,
    stdout: run.stdout,
    stderr: run.stderr,
    startedAt: run.startedAt,
    completedAt: run.completedAt,
  };
}
