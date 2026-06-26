import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { AuthController } from './auth.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [AuthController],
})
export class AuthModule {}
