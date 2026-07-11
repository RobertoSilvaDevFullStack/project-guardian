import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { AgentsController } from './agents.controller';
import { AgentRunsController } from './agent-runs.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [AgentsController, AgentRunsController],
})
export class AgentsModule {}
