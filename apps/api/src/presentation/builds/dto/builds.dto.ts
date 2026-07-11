import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class ProjectBuildParamDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  projectId!: string;
}

export class BuildIdParamDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  id!: string;
}

export class RunBuildDto {
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  autoCommit?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  autoPush?: boolean;
}

export class BuildRunResponseDto {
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

  @ApiProperty()
  scriptName!: string;

  @ApiProperty({ nullable: true })
  exitCode!: number | null;

  @ApiProperty()
  startedAt!: Date;

  @ApiProperty({ nullable: true })
  completedAt!: Date | null;

  @ApiProperty({ nullable: true })
  durationMs!: number | null;

  @ApiProperty()
  createdAt!: Date;
}

export class RunBuildResponseDto {
  @ApiProperty({ type: BuildRunResponseDto })
  build!: BuildRunResponseDto;

  @ApiProperty()
  autoCommitRequested!: boolean;

  @ApiProperty()
  autoPushRequested!: boolean;
}

export class ListBuildHistoryQueryDto {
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

export class PaginatedBuildHistoryResponseDto {
  @ApiProperty({ type: [BuildRunResponseDto] })
  data!: BuildRunResponseDto[];

  @ApiProperty()
  meta!: {
    page: number;
    limit: number;
    total: number;
  };
}

export class BuildLogsResponseDto {
  @ApiProperty({ nullable: true })
  stdout!: string | null;

  @ApiProperty({ nullable: true })
  stderr!: string | null;
}
