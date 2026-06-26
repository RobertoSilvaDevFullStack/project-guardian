import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { WorkspacesController } from './workspaces.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [WorkspacesController],
})
export class WorkspacesModule {}
