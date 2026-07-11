import { Controller, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@guardian/shared';
import { GetAgentRunUseCase } from '../../application/agents/agent-run.use-cases';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import { AgentRunIdParamDto, AgentRunResponseDto } from './dto/agents.dto';
import { toAgentRunResponseDto } from './agents.mapper';

@ApiTags('Agent Runs')
@ApiBearerAuth()
@Controller('agent-runs')
export class AgentRunsController {
  constructor(private readonly getAgentRunUseCase: GetAgentRunUseCase) {}

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get agent run details' })
  @ApiOkResponse({ type: AgentRunResponseDto })
  async getById(@Param() params: AgentRunIdParamDto): Promise<AgentRunResponseDto> {
    const run = await this.getAgentRunUseCase.execute(params.id);
    return toAgentRunResponseDto(run);
  }
}
