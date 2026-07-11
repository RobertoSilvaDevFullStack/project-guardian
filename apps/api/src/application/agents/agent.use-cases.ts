import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AGENT_REPOSITORY, AgentRepository } from '../../domain';
import type { ProjectAgent } from '../../domain/entities/agent.entity';
import { slugify } from '../../domain/services/slug.util';

export interface CreateAgentInput {
  projectId: string;
  providerId: string;
  name: string;
  slug?: string;
  description?: string | null;
  systemPrompt: string;
  model?: string | null;
  temperature?: number | null;
  isActive?: boolean;
  isDefault?: boolean;
}

@Injectable()
export class CreateAgentUseCase {
  constructor(@Inject(AGENT_REPOSITORY) private readonly agentRepository: AgentRepository) {}

  async execute(input: CreateAgentInput): Promise<ProjectAgent> {
    const projectExists = await this.agentRepository.projectExists(input.projectId);
    if (!projectExists) {
      throw new NotFoundException('Project not found');
    }

    const providerExists = await this.agentRepository.providerExists(input.providerId);
    if (!providerExists) {
      throw new NotFoundException('AI provider not found');
    }

    const slug = input.slug ?? slugify(input.name);
    if (!slug) {
      throw new BadRequestException('Unable to generate agent slug from name');
    }

    const existing = await this.agentRepository.findBySlug(slug);
    if (existing) {
      throw new ConflictException('Agent slug already exists');
    }

    if (input.isDefault) {
      await this.agentRepository.clearDefaultForProject(input.projectId);
    }

    return this.agentRepository.create({
      projectId: input.projectId,
      providerId: input.providerId,
      name: input.name,
      slug,
      description: input.description,
      systemPrompt: input.systemPrompt,
      model: input.model,
      temperature: input.temperature,
      isActive: input.isActive,
      isDefault: input.isDefault,
    });
  }
}

export interface UpdateAgentInput {
  id: string;
  name?: string;
  slug?: string;
  description?: string | null;
  systemPrompt?: string;
  model?: string | null;
  temperature?: number | null;
  isActive?: boolean;
  isDefault?: boolean;
  providerId?: string;
}

@Injectable()
export class UpdateAgentUseCase {
  constructor(@Inject(AGENT_REPOSITORY) private readonly agentRepository: AgentRepository) {}

  async execute(input: UpdateAgentInput): Promise<ProjectAgent> {
    const existing = await this.agentRepository.findById(input.id);
    if (!existing) {
      throw new NotFoundException('Agent not found');
    }

    if (input.providerId) {
      const providerExists = await this.agentRepository.providerExists(input.providerId);
      if (!providerExists) {
        throw new NotFoundException('AI provider not found');
      }
    }

    if (input.slug && input.slug !== existing.slug) {
      const slugTaken = await this.agentRepository.findBySlug(input.slug);
      if (slugTaken) {
        throw new ConflictException('Agent slug already exists');
      }
    }

    if (input.isDefault) {
      await this.agentRepository.clearDefaultForProject(existing.projectId, existing.id);
    }

    return this.agentRepository.update(input.id, {
      name: input.name,
      slug: input.slug,
      description: input.description,
      systemPrompt: input.systemPrompt,
      model: input.model,
      temperature: input.temperature,
      isActive: input.isActive,
      isDefault: input.isDefault,
      providerId: input.providerId,
    });
  }
}

export interface ListAgentsInput {
  page?: number;
  limit?: number;
  projectId?: string;
  isActive?: boolean;
}

@Injectable()
export class ListAgentsUseCase {
  constructor(@Inject(AGENT_REPOSITORY) private readonly agentRepository: AgentRepository) {}

  async execute(input: ListAgentsInput) {
    return this.agentRepository.findAll({
      page: input.page ?? 1,
      limit: input.limit ?? 20,
      projectId: input.projectId,
      isActive: input.isActive,
    });
  }
}

@Injectable()
export class GetAgentUseCase {
  constructor(@Inject(AGENT_REPOSITORY) private readonly agentRepository: AgentRepository) {}

  async execute(id: string): Promise<ProjectAgent> {
    const agent = await this.agentRepository.findById(id);
    if (!agent) {
      throw new NotFoundException('Agent not found');
    }
    return agent;
  }
}

@Injectable()
export class DeleteAgentUseCase {
  constructor(@Inject(AGENT_REPOSITORY) private readonly agentRepository: AgentRepository) {}

  async execute(id: string): Promise<void> {
    const agent = await this.agentRepository.findById(id);
    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    await this.agentRepository.softDelete(id);
  }
}
