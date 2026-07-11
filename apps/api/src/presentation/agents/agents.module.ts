import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { AgentsController } from './agents.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [AgentsController],
})
export class AgentsModule {}
