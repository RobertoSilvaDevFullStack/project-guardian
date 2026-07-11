import { Injectable } from '@nestjs/common';
import { createProjectDiscoveryService, type DiscoveredProject } from '@guardian/scanner';

export interface DiscoverProjectsInput {
  rootPath: string;
  maxDepth?: number;
}

@Injectable()
export class DiscoverProjectsUseCase {
  private readonly discovery = createProjectDiscoveryService();

  async execute(input: DiscoverProjectsInput): Promise<DiscoveredProject[]> {
    return this.discovery.discover(input.rootPath, { maxDepth: input.maxDepth });
  }
}
