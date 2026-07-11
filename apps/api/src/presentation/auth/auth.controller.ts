import { Body, Controller, HttpCode, HttpStatus, Ip, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoginUseCase } from '../../application/auth/login.use-case';
import { LogoutUseCase } from '../../application/auth/logout.use-case';
import { RefreshTokenUseCase } from '../../application/auth/refresh-token.use-case';
import { Public } from '../../infrastructure/auth/auth.decorators';
import { CurrentUser } from '../../infrastructure/auth/current-user.decorator';
import type { JwtPayload } from '../../domain/services/token.service.interface';
import { AuthResponseDto, LoginDto, LogoutResponseDto, RefreshTokenDto } from './dto/auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user' })
  @ApiOkResponse({ type: AuthResponseDto })
  async login(@Body() dto: LoginDto, @Ip() ip: string): Promise<AuthResponseDto> {
    return this.loginUseCase.execute({ ...dto, ipAddress: ip });
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiOkResponse({ type: AuthResponseDto })
  async refresh(@Body() dto: RefreshTokenDto): Promise<AuthResponseDto> {
    return this.refreshTokenUseCase.execute(dto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke refresh token' })
  @ApiOkResponse({ type: LogoutResponseDto })
  async logout(
    @Body() dto: RefreshTokenDto,
    @CurrentUser() currentUser: JwtPayload,
    @Ip() ip: string,
  ): Promise<LogoutResponseDto> {
    await this.logoutUseCase.execute({
      refreshToken: dto.refreshToken,
      actor: { userId: currentUser.sub, ipAddress: ip },
    });
    return { success: true };
  }
}
