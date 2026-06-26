import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../infrastructure/auth/auth.decorators';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { HealthResponseDto } from './dto/health-response.dto';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiOkResponse({ type: HealthResponseDto })
  async check(): Promise<HealthResponseDto> {
    const databaseHealthy = await this.prisma.isHealthy();

    return {
      status: databaseHealthy ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      version: '0.1.0',
      database: databaseHealthy ? 'connected' : 'disconnected',
    };
  }
}
