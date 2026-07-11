import type { ProjectAgent } from '../../domain/entities/agent.entity';
import type { AgentResponseDto } from './dto/agents.dto';

export function toAgentResponseDto(agent: ProjectAgent): AgentResponseDto {
  return {
    id: agent.id,
    projectId: agent.projectId,
    providerId: agent.providerId,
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
