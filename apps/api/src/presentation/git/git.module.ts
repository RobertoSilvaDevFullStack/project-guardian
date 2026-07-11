import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { GitController } from './git.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [GitController],
})
export class GitModule {}
