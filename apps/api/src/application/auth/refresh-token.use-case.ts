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

export interface RefreshTokenInput {
  refreshToken: string;
}

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: RefreshTokenRepository,
    @Inject(TOKEN_SERVICE) private readonly tokenService: TokenService,
  ) {}

  async execute(input: RefreshTokenInput): Promise<TokenPair> {
    const tokenHash = this.tokenService.hashRefreshToken(input.refreshToken);
    const storedToken = await this.refreshTokenRepository.findByTokenHash(tokenHash);

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.userRepository.findById(storedToken.userId);

    if (!user) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    await this.refreshTokenRepository.revoke(storedToken.id);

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

    return {
      accessToken,
      refreshToken,
      expiresIn: this.tokenService.getAccessTokenExpiresInSeconds(),
    };
  }
}
