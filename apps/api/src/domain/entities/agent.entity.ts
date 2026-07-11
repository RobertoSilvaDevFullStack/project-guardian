export type AiProviderKind = 'openai' | 'ollama' | 'hermes' | 'mock';

export class AiProvider {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly slug: string,
    public readonly type: AiProviderKind,
    public readonly isActive: boolean,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}

export class ProjectAgent {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly providerId: string,
    public readonly providerSlug: string,
    public readonly providerName: string,
    public readonly name: string,
    public readonly slug: string,
    public readonly description: string | null,
    public readonly systemPrompt: string,
    public readonly model: string | null,
    public readonly temperature: number | null,
    public readonly isActive: boolean,
    public readonly isDefault: boolean,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}

export type AgentRunStatusKind = 'success' | 'failed' | 'cancelled' | 'running';

export type AgentRunTriggerKind =
  | 'manual'
  | 'cron'
  | 'build_failed'
  | 'scan_completed'
  | 'dependency_update';

export class ProjectAgentRun {
  constructor(
    public readonly id: string,
    public readonly agentId: string,
    public readonly agentName: string,
    public readonly status: AgentRunStatusKind,
    public readonly triggerType: AgentRunTriggerKind,
    public readonly input: string | null,
    public readonly output: string | null,
    public readonly startedAt: Date,
    public readonly finishedAt: Date | null,
    public readonly durationMs: number | null,
    public readonly createdAt: Date,
  ) {}
}
