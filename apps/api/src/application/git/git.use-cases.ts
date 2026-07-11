import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { createGitOperationService } from '@guardian/git';
import { GIT_REPOSITORY, GitRepository, PROJECT_REPOSITORY, ProjectRepository } from '../../domain';
import type { AuditActor } from '../../domain/entities/audit-log.entity';
import type { GitOperationRun } from '../../domain/entities/git.entity';
import { RecordAuditLogUseCase } from '../audit/audit-log.use-cases';

async function persistGitResult(
  repository: GitRepository,
  projectId: string,
  result: Awaited<ReturnType<ReturnType<typeof createGitOperationService>['pull']>>,
) {
  return repository.create({
    projectId,
    operation: result.operation,
    status: result.success ? 'success' : 'failed',
    command: result.command,
    message: result.commitMessage ?? null,
    stdout: result.stdout || null,
    stderr: result.stderr || null,
    exitCode: result.exitCode,
    startedAt: result.startedAt,
    completedAt: result.completedAt,
    durationMs: result.durationMs,
  });
}

async function recordGitAudit(
  recordAuditLogUseCase: RecordAuditLogUseCase,
  actor: AuditActor | undefined,
  projectId: string,
  operation: GitOperationRun,
): Promise<void> {
  if (!actor) {
    return;
  }

  const actionMap = {
    pull: 'git_pull',
    commit: 'git_commit',
    push: 'git_push',
  } as const;

  await recordAuditLogUseCase.execute({
    userId: actor.userId,
    projectId,
    action: actionMap[operation.operation],
    result: operation.status,
    ipAddress: actor.ipAddress,
    message: operation.message,
    metadata: {
      operationId: operation.id,
      command: operation.command,
      exitCode: operation.exitCode,
    },
  });
}

@Injectable()
export class PullGitUseCase {
  private readonly gitService = createGitOperationService();

  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(GIT_REPOSITORY) private readonly gitRepository: GitRepository,
    private readonly recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {}

  async execute(projectId: string, actor?: AuditActor): Promise<GitOperationRun> {
    const project = await this.projectRepository.findById(projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    try {
      const result = await this.gitService.pull(project.localPath);
      const operation = await persistGitResult(this.gitRepository, projectId, result);
      await recordGitAudit(this.recordAuditLogUseCase, actor, projectId, operation);
      return operation;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Git pull failed';

      if (message.includes('not a Git repository')) {
        throw new BadRequestException(message);
      }

      throw error;
    }
  }
}

export interface CommitGitInput {
  projectId: string;
  message: string;
  actor?: AuditActor;
}

@Injectable()
export class CommitGitUseCase {
  private readonly gitService = createGitOperationService();

  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(GIT_REPOSITORY) private readonly gitRepository: GitRepository,
    private readonly recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {}

  async execute(input: CommitGitInput): Promise<GitOperationRun> {
    const project = await this.projectRepository.findById(input.projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    try {
      const result = await this.gitService.commit(project.localPath, input.message);
      const operation = await persistGitResult(this.gitRepository, input.projectId, result);
      await recordGitAudit(this.recordAuditLogUseCase, input.actor, input.projectId, operation);
      return operation;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Git commit failed';

      if (message.includes('not a Git repository')) {
        throw new BadRequestException(message);
      }

      throw error;
    }
  }
}

@Injectable()
export class PushGitUseCase {
  private readonly gitService = createGitOperationService();

  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(GIT_REPOSITORY) private readonly gitRepository: GitRepository,
    private readonly recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {}

  async execute(projectId: string, actor?: AuditActor): Promise<GitOperationRun> {
    const project = await this.projectRepository.findById(projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    try {
      const result = await this.gitService.push(project.localPath);
      const operation = await persistGitResult(this.gitRepository, projectId, result);
      await recordGitAudit(this.recordAuditLogUseCase, actor, projectId, operation);
      return operation;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Git push failed';

      if (message.includes('not a Git repository')) {
        throw new BadRequestException(message);
      }

      throw error;
    }
  }
}

export interface ListGitHistoryInput {
  projectId: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class ListGitHistoryUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly projectRepository: ProjectRepository,
    @Inject(GIT_REPOSITORY) private readonly gitRepository: GitRepository,
  ) {}

  async execute(input: ListGitHistoryInput) {
    const project = await this.projectRepository.findById(input.projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const page = input.page ?? 1;
    const limit = input.limit ?? 20;

    return this.gitRepository.listByProjectId({
      projectId: input.projectId,
      page,
      limit,
    });
  }
}
