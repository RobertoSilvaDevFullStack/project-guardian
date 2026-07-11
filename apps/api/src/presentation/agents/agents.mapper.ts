import type { ProjectAgent, ProjectAgentRun } from '../../domain/entities/agent.entity';
import type { AgentResponseDto, AgentRunResponseDto } from './dto/agents.dto';

export function toAgentResponseDto(agent: ProjectAgent): AgentResponseDto {
  return {
    id: agent.id,
    projectId: agent.projectId,
    providerId: agent.providerId,
    providerSlug: agent.providerSlug,
    providerName: agent.providerName,
    name: agent.name,
    slug: agent.slug,
    description: agent.description,
    systemPrompt: agent.systemPrompt,
    model: agent.model,
    temperature: agent.temperature,
    isActive: agent.isActive,
    isDefault: agent.isDefault,
    createdAt: agent.createdAt,
    updatedAt: agent.updatedAt,
  };
}

export function toAgentRunResponseDto(run: ProjectAgentRun): AgentRunResponseDto {
  return {
    id: run.id,
    agentId: run.agentId,
    agentName: run.agentName,
    status: run.status,
    triggerType: run.triggerType,
    input: run.input,
    output: run.output,
    startedAt: run.startedAt,
    finishedAt: run.finishedAt,
    durationMs: run.durationMs,
    createdAt: run.createdAt,
  };
}
