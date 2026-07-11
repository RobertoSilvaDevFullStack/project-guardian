import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class ProjectIdParamDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  id!: string;
}

export class ProjectDependencyParamDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  projectId!: string;
}

export class ProjectDependencyResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  projectId!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  declaredVersion!: string;

  @ApiProperty({ nullable: true })
  currentVersion!: string | null;

  @ApiProperty({ nullable: true })
  wantedVersion!: string | null;

  @ApiProperty({ nullable: true })
  latestVersion!: string | null;

  @ApiProperty({ enum: ['production', 'development'] })
  type!: 'production' | 'development';

  @ApiProperty()
  isOutdated!: boolean;

  @ApiProperty()
  scannedAt!: Date;
}

export class ListDependenciesResponseDto {
  @ApiProperty({ type: [ProjectDependencyResponseDto] })
  data!: ProjectDependencyResponseDto[];

  @ApiProperty()
  count!: number;
}

export class DependencyScanRunResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  projectId!: string;

  @ApiProperty()
  totalCount!: number;

  @ApiProperty()
  outdatedCount!: number;

  @ApiProperty()
  scannedAt!: Date;
}

export class ScanDependenciesResponseDto {
  @ApiProperty({ type: DependencyScanRunResponseDto })
  scanRun!: DependencyScanRunResponseDto;

  @ApiProperty({ type: [ProjectDependencyResponseDto] })
  dependencies!: ProjectDependencyResponseDto[];
}

export class UpdateDependenciesDto {
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  autoCommit?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  autoPush?: boolean;
}

export class DependencyUpdateRunResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  projectId!: string;

  @ApiProperty({ enum: ['success', 'failed'] })
  status!: 'success' | 'failed';

  @ApiProperty({ nullable: true })
  packageManager!: string | null;

  @ApiProperty()
  command!: string;

  @ApiProperty({ nullable: true })
  stdout!: string | null;

  @ApiProperty({ nullable: true })
  stderr!: string | null;

  @ApiProperty()
  startedAt!: Date;

  @ApiProperty({ nullable: true })
  completedAt!: Date | null;
}

export class UpdateDependenciesResponseDto {
  @ApiProperty({ type: DependencyUpdateRunResponseDto })
  run!: DependencyUpdateRunResponseDto;

  @ApiProperty()
  autoCommitRequested!: boolean;

  @ApiProperty()
  autoPushRequested!: boolean;
}

export class ListDependencyHistoryQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class PaginatedDependencyHistoryResponseDto {
  @ApiProperty({ type: [DependencyUpdateRunResponseDto] })
  data!: DependencyUpdateRunResponseDto[];

  @ApiProperty()
  meta!: {
    page: number;
    limit: number;
    total: number;
  };
}
