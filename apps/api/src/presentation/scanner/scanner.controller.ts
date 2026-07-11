import { Body, Controller, Ip, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@guardian/shared';
import { DiscoverProjectsUseCase } from '../../application/scanner/discover-projects.use-case';
import { RegisterDiscoveredProjectsUseCase } from '../../application/scanner/register-discovered-projects.use-case';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import { CurrentUser } from '../../infrastructure/auth/current-user.decorator';
import type { JwtPayload } from '../../domain/services/token.service.interface';
import { toProjectResponseDto } from '../projects/projects.mapper';
import {
  DiscoverProjectsDto,
  DiscoverProjectsResponseDto,
  DiscoveredProjectDto,
  RegisterDiscoveredProjectsDto,
  RegisterDiscoveredProjectsResponseDto,
} from './dto/scanner.dto';

function mapDiscoveredProject(project: {
  rootPath: string;
  packageJsonPath: string;
  packageManager: string;
  packageJson: DiscoveredProjectDto['packageJson'];
  analysis: DiscoveredProjectDto['analysis'];
}): DiscoveredProjectDto {
  return {
    rootPath: project.rootPath,
    packageJsonPath: project.packageJsonPath,
    packageManager: project.packageManager,
    packageJson: project.packageJson,
    analysis: project.analysis,
  };
}

@ApiTags('Scanner')
@ApiBearerAuth()
@Controller('scanner')
export class ScannerController {
  constructor(
    private readonly discoverProjectsUseCase: DiscoverProjectsUseCase,
    private readonly registerDiscoveredProjectsUseCase: RegisterDiscoveredProjectsUseCase,
  ) {}

  @Post('discover')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Discover Node.js projects under a directory' })
  @ApiOkResponse({ type: DiscoverProjectsResponseDto })
  async discover(@Body() body: DiscoverProjectsDto): Promise<DiscoverProjectsResponseDto> {
    const projects = await this.discoverProjectsUseCase.execute({
      rootPath: body.rootPath,
      maxDepth: body.maxDepth,
    });

    const mapped = projects.map(mapDiscoveredProject);

    return { projects: mapped, count: mapped.length };
  }

  @Post('register')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Discover projects and register them in a workspace' })
  @ApiOkResponse({ type: RegisterDiscoveredProjectsResponseDto })
  async register(
    @Body() body: RegisterDiscoveredProjectsDto,
    @CurrentUser() currentUser: JwtPayload,
    @Ip() ip: string,
  ): Promise<RegisterDiscoveredProjectsResponseDto> {
    const result = await this.registerDiscoveredProjectsUseCase.execute({
      workspaceId: body.workspaceId,
      rootPath: body.rootPath,
      maxDepth: body.maxDepth,
      actor: { userId: currentUser.sub, ipAddress: ip },
    });

    return {
      discovered: result.discovered,
      created: result.created,
      updated: result.updated,
      projects: result.projects.map(toProjectResponseDto),
    };
  }
}
