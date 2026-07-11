import { Body, Controller, Get, Ip, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@guardian/shared';
import {
  CommitGitUseCase,
  ListGitHistoryUseCase,
  PullGitUseCase,
  PushGitUseCase,
} from '../../application/git/git.use-cases';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import { CurrentUser } from '../../infrastructure/auth/current-user.decorator';
import type { JwtPayload } from '../../domain/services/token.service.interface';
import {
  CommitGitDto,
  GitOperationResponseDto,
  ListGitHistoryQueryDto,
  PaginatedGitHistoryResponseDto,
  ProjectGitParamDto,
} from './dto/git.dto';
import { toGitOperationResponseDto } from './git.mapper';

@ApiTags('Git')
@ApiBearerAuth()
@Controller('projects/:projectId/git')
export class GitController {
  constructor(
    private readonly pullGitUseCase: PullGitUseCase,
    private readonly commitGitUseCase: CommitGitUseCase,
    private readonly pushGitUseCase: PushGitUseCase,
    private readonly listGitHistoryUseCase: ListGitHistoryUseCase,
  ) {}

  @Post('pull')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Pull latest changes for project repository' })
  @ApiOkResponse({ type: GitOperationResponseDto })
  async pull(
    @Param() params: ProjectGitParamDto,
    @CurrentUser() currentUser: JwtPayload,
    @Ip() ip: string,
  ): Promise<GitOperationResponseDto> {
    const operation = await this.pullGitUseCase.execute(params.projectId, {
      userId: currentUser.sub,
      ipAddress: ip,
    });
    return toGitOperationResponseDto(operation);
  }

  @Post('commit')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Commit staged changes in project repository' })
  @ApiOkResponse({ type: GitOperationResponseDto })
  async commit(
    @Param() params: ProjectGitParamDto,
    @Body() body: CommitGitDto,
    @CurrentUser() currentUser: JwtPayload,
    @Ip() ip: string,
  ): Promise<GitOperationResponseDto> {
    const operation = await this.commitGitUseCase.execute({
      projectId: params.projectId,
      message: body.message,
      actor: { userId: currentUser.sub, ipAddress: ip },
    });
    return toGitOperationResponseDto(operation);
  }

  @Post('push')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Push commits to remote repository' })
  @ApiOkResponse({ type: GitOperationResponseDto })
  async push(
    @Param() params: ProjectGitParamDto,
    @CurrentUser() currentUser: JwtPayload,
    @Ip() ip: string,
  ): Promise<GitOperationResponseDto> {
    const operation = await this.pushGitUseCase.execute(params.projectId, {
      userId: currentUser.sub,
      ipAddress: ip,
    });
    return toGitOperationResponseDto(operation);
  }

  @Get('history')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List git operation history for project' })
  @ApiOkResponse({ type: PaginatedGitHistoryResponseDto })
  async history(
    @Param() params: ProjectGitParamDto,
    @Query() query: ListGitHistoryQueryDto,
  ): Promise<PaginatedGitHistoryResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.listGitHistoryUseCase.execute({
      projectId: params.projectId,
      page,
      limit,
    });

    return {
      data: result.operations.map(toGitOperationResponseDto),
      meta: { page, limit, total: result.total },
    };
  }
}
