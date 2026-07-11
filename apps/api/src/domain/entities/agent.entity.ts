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
