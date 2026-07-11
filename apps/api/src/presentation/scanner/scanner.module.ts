import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { ScannerController } from './scanner.controller';

@Module({
  imports: [InfrastructureModule, ApplicationModule],
  controllers: [ScannerController],
})
export class ScannerModule {}
