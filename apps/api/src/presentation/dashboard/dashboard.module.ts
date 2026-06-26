import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [DashboardController],
})
export class DashboardModule {}
