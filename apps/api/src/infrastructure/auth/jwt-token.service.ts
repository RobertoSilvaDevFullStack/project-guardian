import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { JwtPayload, TokenService } from '../../domain/services/token.service.interface';

@Injectable()
export class JwtTokenService implements TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  generateAccessToken(payload: JwtPayload): string {
    return this.jwtService.sign(payload);
  }

  verifyAccessToken(token: string): JwtPayload {
    return this.jwtService.verify<JwtPayload>(token);
  }

  generateRefreshToken(): { token: string; hash: string } {
    const token = randomBytes(64).toString('hex');
    return { token, hash: this.hashRefreshToken(token) };
  }

  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  getAccessTokenExpiresInSeconds(): number {
    const expiresIn = this.configService.get<string>('jwt.accessExpiresIn', '15m');
    return this.parseDurationToSeconds(expiresIn);
  }

  getRefreshTokenExpiresAt(): Date {
    const expiresIn = this.configService.get<string>('jwt.refreshExpiresIn', '7d');
    const seconds = this.parseDurationToSeconds(expiresIn);
    return new Date(Date.now() + seconds * 1000);
  }

  private parseDurationToSeconds(value: string): number {
    const match = /^(\d+)([smhd])$/.exec(value);
    if (!match) {
      return 900;
    }

    const amount = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's':
        return amount;
      case 'm':
        return amount * 60;
      case 'h':
        return amount * 3600;
      case 'd':
        return amount * 86400;
      default:
        return 900;
    }
  }
}
