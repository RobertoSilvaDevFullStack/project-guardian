import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@guardian/shared';
import {
  GetAuditLogUseCase,
  ListAuditLogsUseCase,
} from '../../application/audit/audit-log.use-cases';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import {
  AuditLogIdParamDto,
  AuditLogResponseDto,
  ListAuditLogsQueryDto,
  PaginatedAuditLogsResponseDto,
} from './dto/audit.dto';
import { toAuditLogResponseDto } from './audit.mapper';

@ApiTags('Audit Logs')
@ApiBearerAuth()
@Controller('audit-logs')
export class AuditController {
  constructor(
    private readonly listAuditLogsUseCase: ListAuditLogsUseCase,
    private readonly getAuditLogUseCase: GetAuditLogUseCase,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List audit logs' })
  @ApiOkResponse({ type: PaginatedAuditLogsResponseDto })
  async list(@Query() query: ListAuditLogsQueryDto): Promise<PaginatedAuditLogsResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.listAuditLogsUseCase.execute({
      userId: query.user,
      projectId: query.project,
      action: query.action,
      from: query.from ? new Date(query.from) : undefined,
      to: query.to ? new Date(query.to) : undefined,
      page,
      limit,
    });

    return {
      data: result.logs.map(toAuditLogResponseDto),
      meta: { page, limit, total: result.total },
    };
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get audit log details' })
  @ApiOkResponse({ type: AuditLogResponseDto })
  async getById(@Param() params: AuditLogIdParamDto): Promise<AuditLogResponseDto> {
    const log = await this.getAuditLogUseCase.execute(params.id);
    return toAuditLogResponseDto(log);
  }
}
