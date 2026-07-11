export type AuditActionKind =
  | 'user_login'
  | 'user_logout'
  | 'project_registered'
  | 'dependency_scan'
  | 'dependency_update'
  | 'build_executed'
  | 'git_pull'
  | 'git_commit'
  | 'git_push'
  | 'workspace_created';

export type AuditResultKind = 'success' | 'failed';

export class AuditLog {
  constructor(
    public readonly id: string,
    public readonly userId: string | null,
    public readonly userEmail: string | null,
    public readonly projectId: string | null,
    public readonly projectName: string | null,
    public readonly action: AuditActionKind,
    public readonly result: AuditResultKind,
    public readonly ipAddress: string | null,
    public readonly message: string | null,
    public readonly metadata: Record<string, unknown> | null,
    public readonly createdAt: Date,
  ) {}
}

export interface AuditActor {
  userId: string;
  ipAddress?: string | null;
}
