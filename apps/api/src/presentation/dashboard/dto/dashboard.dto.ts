import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class DashboardActivityDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ enum: ['PROJECT_UPDATED', 'PROJECT_CREATED', 'WORKSPACE_CREATED'] })
  type!: 'PROJECT_UPDATED' | 'PROJECT_CREATED' | 'WORKSPACE_CREATED';

  @ApiProperty()
  title!: string;

  @ApiProperty()
  timestamp!: Date;
}

export class GlobalDashboardResponseDto {
  @ApiProperty({ example: 18 })
  projects!: number;

  @ApiProperty({ example: 15 })
  healthyProjects!: number;

  @ApiProperty({ example: 2 })
  failedProjects!: number;

  @ApiProperty({ example: 3 })
  workspaces!: number;

  @ApiProperty({ example: 0 })
  pendingDependencies!: number;

  @ApiProperty({ example: 0 })
  activeAgents!: number;

  @ApiPropertyOptional({ nullable: true, example: null })
  lastScan!: string | null;

  @ApiProperty({ type: [DashboardActivityDto] })
  recentActivity!: DashboardActivityDto[];
}

export class ProjectDashboardResponseDto {
  @ApiProperty()
  projectId!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  slug!: string;

  @ApiProperty()
  isActive!: boolean;

  @ApiProperty()
  workspaceId!: string;

  @ApiProperty()
  workspaceName!: string;

  @ApiPropertyOptional({ nullable: true })
  lastScan!: string | null;

  @ApiProperty()
  updatedAt!: Date;
}

export class ProjectDashboardParamDto {
  @ApiProperty()
  @IsUUID()
  id!: string;
}
