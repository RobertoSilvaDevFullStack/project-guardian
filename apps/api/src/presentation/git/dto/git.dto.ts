import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';

export class ProjectGitParamDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  projectId!: string;
}

export class CommitGitDto {
  @ApiProperty({ example: 'chore: update dependencies' })
  @IsString()
  @IsNotEmpty()
  message!: string;
}

export class GitOperationResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  projectId!: string;

  @ApiProperty({ enum: ['pull', 'commit', 'push'] })
  operation!: 'pull' | 'commit' | 'push';

  @ApiProperty({ enum: ['success', 'failed'] })
  status!: 'success' | 'failed';

  @ApiProperty()
  command!: string;

  @ApiProperty({ nullable: true })
  message!: string | null;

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

export class ListGitHistoryQueryDto {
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

export class PaginatedGitHistoryResponseDto {
  @ApiProperty({ type: [GitOperationResponseDto] })
  data!: GitOperationResponseDto[];

  @ApiProperty()
  meta!: {
    page: number;
    limit: number;
    total: number;
  };
}
