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
  CreateProjectUseCase,
  DeleteProjectUseCase,
  GetProjectUseCase,
  ListProjectsUseCase,
  UpdateProjectUseCase,
} from '../../application/projects/project.use-cases';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import {
  CreateProjectDto,
  ListProjectsQueryDto,
  PaginatedProjectsResponseDto,
  ProjectIdParamDto,
  ProjectResponseDto,
  UpdateProjectDto,
} from './dto/projects.dto';
import { toProjectResponseDto } from './projects.mapper';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly listProjectsUseCase: ListProjectsUseCase,
    private readonly getProjectUseCase: GetProjectUseCase,
    private readonly createProjectUseCase: CreateProjectUseCase,
    private readonly updateProjectUseCase: UpdateProjectUseCase,
    private readonly deleteProjectUseCase: DeleteProjectUseCase,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List projects' })
  @ApiOkResponse({ type: PaginatedProjectsResponseDto })
  async list(@Query() query: ListProjectsQueryDto): Promise<PaginatedProjectsResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.listProjectsUseCase.execute({
      page,
      limit,
      workspaceId: query.workspaceId,
      isActive: query.isActive,
    });

    return {
      data: result.projects.map(toProjectResponseDto),
      meta: { page, limit, total: result.total },
    };
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get project by ID' })
  @ApiOkResponse({ type: ProjectResponseDto })
  async getById(@Param() params: ProjectIdParamDto): Promise<ProjectResponseDto> {
    const project = await this.getProjectUseCase.execute(params.id);
    return toProjectResponseDto(project);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Register project' })
  @ApiOkResponse({ type: ProjectResponseDto })
  async create(@Body() dto: CreateProjectDto): Promise<ProjectResponseDto> {
    const project = await this.createProjectUseCase.execute(dto);
    return toProjectResponseDto(project);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Update project' })
  @ApiOkResponse({ type: ProjectResponseDto })
  async update(
    @Param() params: ProjectIdParamDto,
    @Body() dto: UpdateProjectDto,
  ): Promise<ProjectResponseDto> {
    const project = await this.updateProjectUseCase.execute({ id: params.id, ...dto });
    return toProjectResponseDto(project);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete project' })
  async delete(@Param() params: ProjectIdParamDto): Promise<void> {
    await this.deleteProjectUseCase.execute(params.id);
  }
}
