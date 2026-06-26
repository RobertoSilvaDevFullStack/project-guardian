import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { ProjectsController } from './projects.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [ProjectsController],
})
export class ProjectsModule {}
