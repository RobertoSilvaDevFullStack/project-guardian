import type { ProjectAgent } from '../entities/agent.entity';

export interface CreateAgentData {
  projectId: string;
  providerId: string;
  name: string;
  slug: string;
  description?: string | null;
  systemPrompt: string;
  model?: string | null;
  temperature?: number | null;
  isActive?: boolean;
  isDefault?: boolean;
}

export interface UpdateAgentData {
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

export interface ListAgentsFilter {
  page: number;
  limit: number;
  projectId?: string;
  isActive?: boolean;
}

export interface PaginatedAgents {
  agents: ProjectAgent[];
  total: number;
}

export interface AgentRepository {
  findById(id: string): Promise<ProjectAgent | null>;
  findBySlug(slug: string): Promise<ProjectAgent | null>;
  findAll(filter: ListAgentsFilter): Promise<PaginatedAgents>;
  create(data: CreateAgentData): Promise<ProjectAgent>;
  update(id: string, data: UpdateAgentData): Promise<ProjectAgent>;
  softDelete(id: string): Promise<void>;
  providerExists(providerId: string): Promise<boolean>;
  projectExists(projectId: string): Promise<boolean>;
  clearDefaultForProject(projectId: string, exceptAgentId?: string): Promise<void>;
}

export const AGENT_REPOSITORY = Symbol('AGENT_REPOSITORY');
