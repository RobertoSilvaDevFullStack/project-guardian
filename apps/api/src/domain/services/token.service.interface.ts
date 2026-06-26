import { UserRole } from '@guardian/shared';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface TokenService {
  generateAccessToken(payload: JwtPayload): string;
  verifyAccessToken(token: string): JwtPayload;
  generateRefreshToken(): { token: string; hash: string };
  hashRefreshToken(token: string): string;
  getAccessTokenExpiresInSeconds(): number;
  getRefreshTokenExpiresAt(): Date;
}

export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');
