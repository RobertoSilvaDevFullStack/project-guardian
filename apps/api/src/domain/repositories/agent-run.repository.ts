import type {
  AgentRunStatusKind,
  AgentRunTriggerKind,
  ProjectAgentRun,
} from '../entities/agent.entity';

export interface CreateAgentRunInput {
  agentId: string;
  status: AgentRunStatusKind;
  triggerType: AgentRunTriggerKind;
  input?: string | null;
  output?: string | null;
  startedAt: Date;
  finishedAt?: Date | null;
  durationMs?: number | null;
}

export interface ListAgentRunsFilter {
  agentId: string;
  page: number;
  limit: number;
}

export interface PaginatedAgentRuns {
  runs: ProjectAgentRun[];
  total: number;
}

export interface AgentRunRepository {
  create(input: CreateAgentRunInput): Promise<ProjectAgentRun>;
  findById(id: string): Promise<ProjectAgentRun | null>;
  listByAgentId(filter: ListAgentRunsFilter): Promise<PaginatedAgentRuns>;
}

export const AGENT_RUN_REPOSITORY = Symbol('AGENT_RUN_REPOSITORY');
