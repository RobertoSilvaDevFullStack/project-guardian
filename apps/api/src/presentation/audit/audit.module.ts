import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { AuditController } from './audit.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [AuditController],
})
export class AuditModule {}
