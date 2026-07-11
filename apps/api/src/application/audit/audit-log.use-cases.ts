import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  AUDIT_LOG_REPOSITORY,
  AuditLogRepository,
  type CreateAuditLogInput,
  type ListAuditLogsFilter,
} from '../../domain/repositories/audit-log.repository';
import type { AuditLog } from '../../domain/entities/audit-log.entity';

@Injectable()
export class RecordAuditLogUseCase {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY) private readonly auditLogRepository: AuditLogRepository,
  ) {}

  async execute(input: CreateAuditLogInput): Promise<void> {
    try {
      await this.auditLogRepository.create(input);
    } catch {
      // Audit logging must not break primary operations.
    }
  }
}

@Injectable()
export class ListAuditLogsUseCase {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY) private readonly auditLogRepository: AuditLogRepository,
  ) {}

  async execute(filter: ListAuditLogsFilter) {
    return this.auditLogRepository.list({
      ...filter,
      page: filter.page ?? 1,
      limit: filter.limit ?? 20,
    });
  }
}

@Injectable()
export class GetAuditLogUseCase {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY) private readonly auditLogRepository: AuditLogRepository,
  ) {}

  async execute(id: string): Promise<AuditLog> {
    const log = await this.auditLogRepository.findById(id);

    if (!log) {
      throw new NotFoundException('Audit log not found');
    }

    return log;
  }
}
