import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  AGENT_REPOSITORY,
  AGENT_RUN_REPOSITORY,
  AgentRepository,
  AgentRunRepository,
  PROJECT_REPOSITORY,
  ProjectRepository,
} from '../../domain';
import type { ProjectAgentRun, AgentRunTriggerKind } from '../../domain/entities/agent.entity';
import {
  AI_PROVIDER_SERVICE,
  type AiProviderService,
} from '../../domain/services/ai-provider.service.interface';

export interface RunAgentInput {
  agentId: string;
  input?: string | null;
  triggerType?: AgentRunTriggerKind;
}

@Injectable()
export class RunAgentUseCase {
  constructor(
    @Inject(AGENT_REPOSITORY) private readonly agentRepository: AgentRepository,
    @Inject(AGENT_RUN_REPOSITORY) private readonly agentRunRepository: AgentRunRepository,
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(AI_PROVIDER_SERVICE) private readonly aiProviderService: AiProviderService,
  ) {}

  async execute(input: RunAgentInput): Promise<ProjectAgentRun> {
    const agent = await this.agentRepository.findById(input.agentId);

    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    if (!agent.isActive) {
      throw new BadRequestException('Agent is inactive');
    }

    const project = await this.projectRepository.findById(agent.projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const startedAt = new Date();
    const triggerType = input.triggerType ?? 'manual';
    const userInput = input.input ?? null;

    const result = await this.aiProviderService.execute(agent.providerSlug, {
      agentName: agent.name,
      systemPrompt: agent.systemPrompt,
      model: agent.model,
      temperature: agent.temperature,
      projectName: project.name,
      projectPath: project.localPath,
      userInput,
    });

    const finishedAt = new Date();

    return this.agentRunRepository.create({
      agentId: agent.id,
      status: result.success ? 'success' : 'failed',
      triggerType,
      input: userInput,
      output: result.output,
      startedAt,
      finishedAt,
      durationMs: finishedAt.getTime() - startedAt.getTime(),
    });
  }
}

export interface ListAgentRunsInput {
  agentId: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class ListAgentRunsUseCase {
  constructor(
    @Inject(AGENT_REPOSITORY) private readonly agentRepository: AgentRepository,
    @Inject(AGENT_RUN_REPOSITORY) private readonly agentRunRepository: AgentRunRepository,
  ) {}

  async execute(input: ListAgentRunsInput) {
    const agent = await this.agentRepository.findById(input.agentId);

    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    return this.agentRunRepository.listByAgentId({
      agentId: input.agentId,
      page: input.page ?? 1,
      limit: input.limit ?? 20,
    });
  }
}

@Injectable()
export class GetAgentRunUseCase {
  constructor(
    @Inject(AGENT_RUN_REPOSITORY) private readonly agentRunRepository: AgentRunRepository,
  ) {}

  async execute(id: string): Promise<ProjectAgentRun> {
    const run = await this.agentRunRepository.findById(id);

    if (!run) {
      throw new NotFoundException('Agent run not found');
    }

    return run;
  }
}
