import { Injectable } from '@nestjs/common';
import type {
  AgentExecutionInput,
  AgentExecutionResult,
  AiProviderService,
} from '../../domain/services/ai-provider.service.interface';

@Injectable()
export class DefaultAiProviderService implements AiProviderService {
  async execute(providerSlug: string, input: AgentExecutionInput): Promise<AgentExecutionResult> {
    if (providerSlug === 'mock') {
      return this.runMock(input);
    }

    return {
      success: false,
      output: `Provider "${providerSlug}" is not configured yet. Use the mock provider for local development.`,
    };
  }

  private runMock(input: AgentExecutionInput): AgentExecutionResult {
    const userPrompt = input.userInput?.trim() || 'Perform a routine project health check.';
    const output = [
      `# ${input.agentName} — Analysis`,
      '',
      `**Project:** ${input.projectName}`,
      `**Path:** ${input.projectPath}`,
      `**Model:** ${input.model ?? 'mock-default'}`,
      '',
      '## Summary',
      `Guardian agent reviewed the project using the configured system prompt.`,
      '',
      '## User request',
      userPrompt,
      '',
      '## Recommendations',
      '- Run dependency scan to detect outdated packages.',
      '- Execute build to validate project health.',
      '- Review recent git activity for pending changes.',
      '',
      '## System prompt (excerpt)',
      input.systemPrompt.slice(0, 280) + (input.systemPrompt.length > 280 ? '...' : ''),
    ].join('\n');

    return { success: true, output };
  }
}
