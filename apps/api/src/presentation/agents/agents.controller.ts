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
  CreateAgentUseCase,
  DeleteAgentUseCase,
  GetAgentUseCase,
  ListAgentsUseCase,
  UpdateAgentUseCase,
} from '../../application/agents/agent.use-cases';
import {
  ListAgentRunsUseCase,
  RunAgentUseCase,
} from '../../application/agents/agent-run.use-cases';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import {
  AgentIdParamDto,
  AgentResponseDto,
  AgentRunResponseDto,
  CreateAgentDto,
  ListAgentRunsQueryDto,
  ListAgentsQueryDto,
  PaginatedAgentRunsResponseDto,
  PaginatedAgentsResponseDto,
  RunAgentDto,
  UpdateAgentDto,
} from './dto/agents.dto';
import { toAgentResponseDto, toAgentRunResponseDto } from './agents.mapper';

@ApiTags('Guardian Agents')
@ApiBearerAuth()
@Controller('agents')
export class AgentsController {
  constructor(
    private readonly listAgentsUseCase: ListAgentsUseCase,
    private readonly getAgentUseCase: GetAgentUseCase,
    private readonly createAgentUseCase: CreateAgentUseCase,
    private readonly updateAgentUseCase: UpdateAgentUseCase,
    private readonly deleteAgentUseCase: DeleteAgentUseCase,
    private readonly runAgentUseCase: RunAgentUseCase,
    private readonly listAgentRunsUseCase: ListAgentRunsUseCase,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List guardian agents' })
  @ApiOkResponse({ type: PaginatedAgentsResponseDto })
  async list(@Query() query: ListAgentsQueryDto): Promise<PaginatedAgentsResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.listAgentsUseCase.execute({
      page,
      limit,
      projectId: query.projectId,
      isActive: query.isActive,
    });

    return {
      data: result.agents.map(toAgentResponseDto),
      meta: { page, limit, total: result.total },
    };
  }

  @Post(':id/run')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Run guardian agent' })
  @ApiOkResponse({ type: AgentRunResponseDto })
  async run(
    @Param() params: AgentIdParamDto,
    @Body() dto: RunAgentDto,
  ): Promise<AgentRunResponseDto> {
    const run = await this.runAgentUseCase.execute({
      agentId: params.id,
      input: dto.input,
      triggerType: dto.triggerType,
    });
    return toAgentRunResponseDto(run);
  }

  @Get(':id/runs')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List agent execution history' })
  @ApiOkResponse({ type: PaginatedAgentRunsResponseDto })
  async listRuns(
    @Param() params: AgentIdParamDto,
    @Query() query: ListAgentRunsQueryDto,
  ): Promise<PaginatedAgentRunsResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.listAgentRunsUseCase.execute({
      agentId: params.id,
      page,
      limit,
    });

    return {
      data: result.runs.map(toAgentRunResponseDto),
      meta: { page, limit, total: result.total },
    };
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get guardian agent by ID' })
  @ApiOkResponse({ type: AgentResponseDto })
  async getById(@Param() params: AgentIdParamDto): Promise<AgentResponseDto> {
    const agent = await this.getAgentUseCase.execute(params.id);
    return toAgentResponseDto(agent);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Create guardian agent' })
  @ApiOkResponse({ type: AgentResponseDto })
  async create(@Body() dto: CreateAgentDto): Promise<AgentResponseDto> {
    const agent = await this.createAgentUseCase.execute(dto);
    return toAgentResponseDto(agent);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Update guardian agent' })
  @ApiOkResponse({ type: AgentResponseDto })
  async update(
    @Param() params: AgentIdParamDto,
    @Body() dto: UpdateAgentDto,
  ): Promise<AgentResponseDto> {
    const agent = await this.updateAgentUseCase.execute({ id: params.id, ...dto });
    return toAgentResponseDto(agent);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete guardian agent' })
  async delete(@Param() params: AgentIdParamDto): Promise<void> {
    await this.deleteAgentUseCase.execute(params.id);
  }
}
