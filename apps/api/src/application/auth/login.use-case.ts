import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  REFRESH_TOKEN_REPOSITORY,
  RefreshTokenRepository,
  TOKEN_SERVICE,
  TokenPair,
  TokenService,
  USER_REPOSITORY,
  UserRepository,
} from '../../domain';
import { PASSWORD_HASHER, PasswordHasher } from '../../domain/services/password-hasher.interface';
import { RecordAuditLogUseCase } from '../audit/audit-log.use-cases';

export interface LoginInput {
  email: string;
  password: string;
  ipAddress?: string | null;
}

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: RefreshTokenRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
    @Inject(TOKEN_SERVICE) private readonly tokenService: TokenService,
    private readonly recordAuditLogUseCase: RecordAuditLogUseCase,
  ) {}

  async execute(input: LoginInput): Promise<TokenPair> {
    const user = await this.userRepository.findByEmail(input.email);

    if (!user) {
      await this.recordAuditLogUseCase.execute({
        action: 'user_login',
        result: 'failed',
        ipAddress: input.ipAddress,
        message: 'Invalid credentials',
        metadata: { email: input.email },
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await this.passwordHasher.verify(input.password, user.passwordHash);

    if (!isValid) {
      await this.recordAuditLogUseCase.execute({
        userId: user.id,
        action: 'user_login',
        result: 'failed',
        ipAddress: input.ipAddress,
        message: 'Invalid credentials',
        metadata: { email: input.email },
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = this.tokenService.generateAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    const { token: refreshToken, hash } = this.tokenService.generateRefreshToken();

    await this.refreshTokenRepository.create(
      user.id,
      hash,
      this.tokenService.getRefreshTokenExpiresAt(),
    );

    await this.recordAuditLogUseCase.execute({
      userId: user.id,
      action: 'user_login',
      result: 'success',
      ipAddress: input.ipAddress,
      metadata: { email: user.email },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: this.tokenService.getAccessTokenExpiresInSeconds(),
    };
  }
}
