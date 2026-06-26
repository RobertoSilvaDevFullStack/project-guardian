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

export interface LoginInput {
  email: string;
  password: string;
}

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: RefreshTokenRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
    @Inject(TOKEN_SERVICE) private readonly tokenService: TokenService,
  ) {}

  async execute(input: LoginInput): Promise<TokenPair> {
    const user = await this.userRepository.findByEmail(input.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await this.passwordHasher.verify(input.password, user.passwordHash);

    if (!isValid) {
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

    return {
      accessToken,
      refreshToken,
      expiresIn: this.tokenService.getAccessTokenExpiresInSeconds(),
    };
  }
}
