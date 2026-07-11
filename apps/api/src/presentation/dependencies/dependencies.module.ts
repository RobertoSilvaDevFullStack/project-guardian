import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { DependenciesController, DependencyHistoryController } from './dependencies.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [DependenciesController, DependencyHistoryController],
})
export class DependenciesModule {}
