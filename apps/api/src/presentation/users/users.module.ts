import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { UsersController } from './users.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [UsersController],
})
export class UsersModule {}
