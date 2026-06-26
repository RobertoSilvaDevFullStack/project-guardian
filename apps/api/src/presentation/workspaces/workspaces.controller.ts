import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@guardian/shared';
import {
  CreateWorkspaceUseCase,
  DeleteWorkspaceUseCase,
  GetWorkspaceUseCase,
  ListWorkspacesUseCase,
  UpdateWorkspaceUseCase,
} from '../../application/workspaces/workspace.use-cases';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import {
  CreateWorkspaceDto,
  ListWorkspacesQueryDto,
  PaginatedWorkspacesResponseDto,
  UpdateWorkspaceDto,
  WorkspaceIdParamDto,
  WorkspaceResponseDto,
} from './dto/workspaces.dto';
import { toWorkspaceResponseDto } from './workspaces.mapper';

@ApiTags('Workspaces')
@ApiBearerAuth()
@Controller('workspaces')
export class WorkspacesController {
  constructor(
    private readonly listWorkspacesUseCase: ListWorkspacesUseCase,
    private readonly getWorkspaceUseCase: GetWorkspaceUseCase,
    private readonly createWorkspaceUseCase: CreateWorkspaceUseCase,
    private readonly updateWorkspaceUseCase: UpdateWorkspaceUseCase,
    private readonly deleteWorkspaceUseCase: DeleteWorkspaceUseCase,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List workspaces' })
  @ApiOkResponse({ type: PaginatedWorkspacesResponseDto })
  async list(@Query() query: ListWorkspacesQueryDto): Promise<PaginatedWorkspacesResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.listWorkspacesUseCase.execute(page, limit);

    return {
      data: result.workspaces.map(toWorkspaceResponseDto),
      meta: { page, limit, total: result.total },
    };
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get workspace by ID' })
  @ApiOkResponse({ type: WorkspaceResponseDto })
  async getById(@Param() params: WorkspaceIdParamDto): Promise<WorkspaceResponseDto> {
    const workspace = await this.getWorkspaceUseCase.execute(params.id);
    return toWorkspaceResponseDto(workspace);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create workspace' })
  @ApiOkResponse({ type: WorkspaceResponseDto })
  async create(@Body() dto: CreateWorkspaceDto): Promise<WorkspaceResponseDto> {
    const workspace = await this.createWorkspaceUseCase.execute(dto);
    return toWorkspaceResponseDto(workspace);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update workspace' })
  @ApiOkResponse({ type: WorkspaceResponseDto })
  async update(
    @Param() params: WorkspaceIdParamDto,
    @Body() dto: UpdateWorkspaceDto,
  ): Promise<WorkspaceResponseDto> {
    const workspace = await this.updateWorkspaceUseCase.execute({ id: params.id, ...dto });
    return toWorkspaceResponseDto(workspace);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete workspace' })
  async delete(@Param() params: WorkspaceIdParamDto): Promise<void> {
    await this.deleteWorkspaceUseCase.execute(params.id);
  }
}
