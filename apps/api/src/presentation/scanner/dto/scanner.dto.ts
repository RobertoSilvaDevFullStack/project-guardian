import { IsInt, IsOptional, IsString, IsUUID, Max, Min, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProjectResponseDto } from '../../projects/dto/projects.dto';

export class DiscoverProjectsDto {
  @ApiProperty({ example: 'G:/PROJETOS/project-guardian' })
  @IsString()
  @MinLength(1)
  rootPath!: string;

  @ApiPropertyOptional({ minimum: 1, maximum: 10, default: 4 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  maxDepth?: number;
}

export class RegisterDiscoveredProjectsDto extends DiscoverProjectsDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  workspaceId!: string;
}

export class ProjectAnalysisDto {
  framework!: string;
  nodeVersion!: string | null;
  packageManagerField!: string | null;
}

export class DiscoveredProjectDto {
  rootPath!: string;
  packageJsonPath!: string;
  packageManager!: string;
  packageJson!: {
    name?: string;
    version?: string;
    private?: boolean;
    engines?: { node?: string };
    packageManager?: string;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  analysis!: ProjectAnalysisDto;
}

export class DiscoverProjectsResponseDto {
  projects!: DiscoveredProjectDto[];
  count!: number;
}

export class RegisterDiscoveredProjectsResponseDto {
  discovered!: number;
  created!: number;
  updated!: number;
  projects!: ProjectResponseDto[];
}
