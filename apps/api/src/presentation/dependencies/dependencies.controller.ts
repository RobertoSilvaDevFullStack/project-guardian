import { Body, Controller, Get, Ip, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@guardian/shared';
import {
  ListDependenciesUseCase,
  ScanDependenciesUseCase,
} from '../../application/dependencies/dependency-scan.use-cases';
import {
  ListDependencyHistoryUseCase,
  UpdateDependenciesUseCase,
} from '../../application/dependencies/dependency-update.use-cases';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import { CurrentUser } from '../../infrastructure/auth/current-user.decorator';
import type { JwtPayload } from '../../domain/services/token.service.interface';
import {
  ListDependenciesResponseDto,
  ListDependencyHistoryQueryDto,
  PaginatedDependencyHistoryResponseDto,
  ProjectDependencyParamDto,
  ScanDependenciesResponseDto,
  UpdateDependenciesDto,
  UpdateDependenciesResponseDto,
} from './dto/dependencies.dto';
import {
  toDependencyScanRunResponseDto,
  toDependencyUpdateRunResponseDto,
  toProjectDependencyResponseDto,
} from './dependencies.mapper';

@ApiTags('Dependencies')
@ApiBearerAuth()
@Controller('projects/:projectId/dependencies')
export class DependenciesController {
  constructor(
    private readonly listDependenciesUseCase: ListDependenciesUseCase,
    private readonly scanDependenciesUseCase: ScanDependenciesUseCase,
    private readonly updateDependenciesUseCase: UpdateDependenciesUseCase,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List project dependencies' })
  @ApiOkResponse({ type: ListDependenciesResponseDto })
  async list(@Param() params: ProjectDependencyParamDto): Promise<ListDependenciesResponseDto> {
    const dependencies = await this.listDependenciesUseCase.execute(params.projectId);
    const mapped = dependencies.map(toProjectDependencyResponseDto);

    return { data: mapped, count: mapped.length };
  }

  @Post('check')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Scan and refresh project dependencies' })
  @ApiOkResponse({ type: ScanDependenciesResponseDto })
  async check(
    @Param() params: ProjectDependencyParamDto,
    @CurrentUser() currentUser: JwtPayload,
    @Ip() ip: string,
  ): Promise<ScanDependenciesResponseDto> {
    const result = await this.scanDependenciesUseCase.execute({
      projectId: params.projectId,
      actor: { userId: currentUser.sub, ipAddress: ip },
    });

    return {
      scanRun: toDependencyScanRunResponseDto(result.scanRun),
      dependencies: result.dependencies.map(toProjectDependencyResponseDto),
    };
  }

  @Post('update')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Update project dependencies' })
  @ApiOkResponse({ type: UpdateDependenciesResponseDto })
  async update(
    @Param() params: ProjectDependencyParamDto,
    @Body() body: UpdateDependenciesDto,
    @CurrentUser() currentUser: JwtPayload,
    @Ip() ip: string,
  ): Promise<UpdateDependenciesResponseDto> {
    const result = await this.updateDependenciesUseCase.execute({
      projectId: params.projectId,
      autoCommit: body.autoCommit,
      autoPush: body.autoPush,
      actor: { userId: currentUser.sub, ipAddress: ip },
    });

    return {
      run: toDependencyUpdateRunResponseDto(result.run),
      autoCommitRequested: result.autoCommitRequested,
      autoPushRequested: result.autoPushRequested,
    };
  }
}

@ApiTags('Dependencies')
@ApiBearerAuth()
@Controller('projects/:projectId/dependency-updates')
export class DependencyHistoryController {
  constructor(private readonly listDependencyHistoryUseCase: ListDependencyHistoryUseCase) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List dependency update history' })
  @ApiOkResponse({ type: PaginatedDependencyHistoryResponseDto })
  async list(
    @Param() params: ProjectDependencyParamDto,
    @Query() query: ListDependencyHistoryQueryDto,
  ): Promise<PaginatedDependencyHistoryResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.listDependencyHistoryUseCase.execute({
      projectId: params.projectId,
      page,
      limit,
    });

    return {
      data: result.runs.map(toDependencyUpdateRunResponseDto),
      meta: { page, limit, total: result.total },
    };
  }
}
