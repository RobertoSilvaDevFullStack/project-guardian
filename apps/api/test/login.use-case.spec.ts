import { describe, expect, it, vi, beforeEach } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@guardian/shared';
import { LoginUseCase } from '../src/application/auth/login.use-case';
import { User } from '../src/domain';

describe('LoginUseCase', () => {
  const mockUser = new User(
    'user-id',
    'admin@guardian.dev',
    'Admin',
    UserRole.ADMIN,
    new Date(),
    new Date(),
  );

  const userRepository = {
    findByEmail: vi.fn(),
    findById: vi.fn(),
    findAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
  };

  const refreshTokenRepository = {
    create: vi.fn(),
    findByTokenHash: vi.fn(),
    revoke: vi.fn(),
    revokeAllForUser: vi.fn(),
  };

  const passwordHasher = {
    hash: vi.fn(),
    verify: vi.fn(),
  };

  const tokenService = {
    generateAccessToken: vi.fn().mockReturnValue('access-token'),
    verifyAccessToken: vi.fn(),
    generateRefreshToken: vi.fn().mockReturnValue({ token: 'refresh-token', hash: 'hash' }),
    hashRefreshToken: vi.fn(),
    getAccessTokenExpiresInSeconds: vi.fn().mockReturnValue(900),
    getRefreshTokenExpiresAt: vi.fn().mockReturnValue(new Date(Date.now() + 7 * 86400000)),
  };

  let loginUseCase: LoginUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    loginUseCase = new LoginUseCase(
      userRepository,
      refreshTokenRepository,
      passwordHasher,
      tokenService,
    );
  });

  it('returns tokens for valid credentials', async () => {
    userRepository.findByEmail.mockResolvedValue({ ...mockUser, passwordHash: 'hash' });
    passwordHasher.verify.mockResolvedValue(true);

    const result = await loginUseCase.execute({
      email: 'admin@guardian.dev',
      password: 'Admin@Guardian123',
    });

    expect(result).toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      expiresIn: 900,
    });
    expect(refreshTokenRepository.create).toHaveBeenCalledOnce();
  });

  it('throws for invalid credentials', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    await expect(
      loginUseCase.execute({ email: 'wrong@guardian.dev', password: 'wrong' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
