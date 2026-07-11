import { Body, Controller, Get, Ip, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@guardian/shared';
import {
  GetBuildLogsUseCase,
  GetBuildUseCase,
  ListBuildHistoryUseCase,
  RunBuildUseCase,
} from '../../application/builds/build.use-cases';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import { CurrentUser } from '../../infrastructure/auth/current-user.decorator';
import type { JwtPayload } from '../../domain/services/token.service.interface';
import {
  BuildIdParamDto,
  BuildLogsResponseDto,
  BuildRunResponseDto,
  ListBuildHistoryQueryDto,
  PaginatedBuildHistoryResponseDto,
  ProjectBuildParamDto,
  RunBuildDto,
  RunBuildResponseDto,
} from './dto/builds.dto';
import { toBuildRunResponseDto } from './builds.mapper';

@ApiTags('Builds')
@ApiBearerAuth()
@Controller('projects/:projectId/build')
export class ProjectBuildController {
  constructor(private readonly runBuildUseCase: RunBuildUseCase) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Run project build' })
  @ApiOkResponse({ type: RunBuildResponseDto })
  async run(
    @Param() params: ProjectBuildParamDto,
    @Body() body: RunBuildDto,
    @CurrentUser() currentUser: JwtPayload,
    @Ip() ip: string,
  ): Promise<RunBuildResponseDto> {
    const result = await this.runBuildUseCase.execute({
      projectId: params.projectId,
      autoCommit: body.autoCommit,
      autoPush: body.autoPush,
      actor: { userId: currentUser.sub, ipAddress: ip },
    });

    return {
      build: toBuildRunResponseDto(result.build),
      autoCommitRequested: result.autoCommitRequested,
      autoPushRequested: result.autoPushRequested,
    };
  }
}

@ApiTags('Builds')
@ApiBearerAuth()
@Controller('projects/:projectId/builds')
export class ProjectBuildHistoryController {
  constructor(private readonly listBuildHistoryUseCase: ListBuildHistoryUseCase) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List project build history' })
  @ApiOkResponse({ type: PaginatedBuildHistoryResponseDto })
  async list(
    @Param() params: ProjectBuildParamDto,
    @Query() query: ListBuildHistoryQueryDto,
  ): Promise<PaginatedBuildHistoryResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.listBuildHistoryUseCase.execute({
      projectId: params.projectId,
      page,
      limit,
    });

    return {
      data: result.builds.map(toBuildRunResponseDto),
      meta: { page, limit, total: result.total },
    };
  }
}

@ApiTags('Builds')
@ApiBearerAuth()
@Controller('builds')
export class BuildsController {
  constructor(
    private readonly getBuildUseCase: GetBuildUseCase,
    private readonly getBuildLogsUseCase: GetBuildLogsUseCase,
  ) {}

  @Get(':id/logs')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get build logs' })
  @ApiOkResponse({ type: BuildLogsResponseDto })
  async getLogs(@Param() params: BuildIdParamDto): Promise<BuildLogsResponseDto> {
    return this.getBuildLogsUseCase.execute(params.id);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get build details' })
  @ApiOkResponse({ type: BuildRunResponseDto })
  async getById(@Param() params: BuildIdParamDto): Promise<BuildRunResponseDto> {
    const build = await this.getBuildUseCase.execute(params.id);
    return toBuildRunResponseDto(build);
  }
}
