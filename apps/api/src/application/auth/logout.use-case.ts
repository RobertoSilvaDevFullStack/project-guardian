import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  REFRESH_TOKEN_REPOSITORY,
  RefreshTokenRepository,
  TOKEN_SERVICE,
  TokenService,
} from '../../domain';
import type { AuditActor } from '../../domain/entities/audit-log.entity';
import { RecordAuditLogUseCase } from '../audit/audit-log.use-cases';

export interface LogoutInput {
  refreshToken: string;
  actor?: AuditActor;
}

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: RefreshTokenRepository,
    @Inject(TOKEN_SERVICE) private readonly tokenService: TokenService,
    private readonly recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {}

  async execute(input: LogoutInput): Promise<void> {
    const tokenHash = this.tokenService.hashRefreshToken(input.refreshToken);
    const storedToken = await this.refreshTokenRepository.findByTokenHash(tokenHash);

    if (!storedToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.refreshTokenRepository.revoke(storedToken.id);

    if (input.actor) {
      await this.recordAuditLogUseCase.execute({
        userId: input.actor.userId,
        action: 'user_logout',
        result: 'success',
        ipAddress: input.actor.ipAddress,
      });
    }
  }
}
