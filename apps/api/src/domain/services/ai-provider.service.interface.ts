export interface AgentExecutionInput {
  agentName: string;
  systemPrompt: string;
  model: string | null;
  temperature: number | null;
  projectName: string;
  projectPath: string;
  userInput: string | null;
}

export interface AgentExecutionResult {
  success: boolean;
  output: string;
}

export interface AiProviderService {
  execute(providerSlug: string, input: AgentExecutionInput): Promise<AgentExecutionResult>;
}

export const AI_PROVIDER_SERVICE = Symbol('AI_PROVIDER_SERVICE');
