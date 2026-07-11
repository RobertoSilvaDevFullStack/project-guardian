import type { AuditActionKind, AuditLog, AuditResultKind } from '../entities/audit-log.entity';

export interface CreateAuditLogInput {
  userId?: string | null;
  projectId?: string | null;
  action: AuditActionKind;
  result: AuditResultKind;
  ipAddress?: string | null;
  message?: string | null;
  metadata?: Record<string, unknown> | null;
}

export interface ListAuditLogsFilter {
  userId?: string;
  projectId?: string;
  action?: AuditActionKind;
  from?: Date;
  to?: Date;
  page: number;
  limit: number;
}

export interface PaginatedAuditLogs {
  logs: AuditLog[];
  total: number;
}

export interface AuditLogRepository {
  create(input: CreateAuditLogInput): Promise<AuditLog>;
  findById(id: string): Promise<AuditLog | null>;
  list(filter: ListAuditLogsFilter): Promise<PaginatedAuditLogs>;
}

export const AUDIT_LOG_REPOSITORY = Symbol('AUDIT_LOG_REPOSITORY');
