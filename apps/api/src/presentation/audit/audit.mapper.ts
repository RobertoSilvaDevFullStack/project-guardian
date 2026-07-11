import type { AuditLog } from '../../domain/entities/audit-log.entity';
import type { AuditLogResponseDto } from './dto/audit.dto';

export function toAuditLogResponseDto(log: AuditLog): AuditLogResponseDto {
  return {
    id: log.id,
    userId: log.userId,
    userEmail: log.userEmail,
    projectId: log.projectId,
    projectName: log.projectName,
    action: log.action,
    result: log.result,
    ipAddress: log.ipAddress,
    message: log.message,
    metadata: log.metadata,
    createdAt: log.createdAt,
  };
}
