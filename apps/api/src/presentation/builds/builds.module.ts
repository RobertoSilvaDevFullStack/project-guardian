import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import {
  BuildsController,
  ProjectBuildController,
  ProjectBuildHistoryController,
} from './builds.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [ProjectBuildController, ProjectBuildHistoryController, BuildsController],
})
export class BuildsModule {}
