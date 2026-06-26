import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@guardian/shared';
import { CreateUserUseCase } from '../../application/users/create-user.use-case';
import { GetUserUseCase, ListUsersUseCase } from '../../application/users/list-get-users.use-case';
import {
  DeleteUserUseCase,
  UpdateUserUseCase,
} from '../../application/users/update-delete-users.use-case';
import { JwtPayload } from '../../domain/services/token.service.interface';
import { CurrentUser } from '../../infrastructure/auth/current-user.decorator';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import {
  CreateUserDto,
  ListUsersQueryDto,
  PaginatedUsersResponseDto,
  UpdateUserDto,
  UserIdParamDto,
  UserResponseDto,
} from './dto/users.dto';
import { toUserResponseDto } from './users.mapper';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'List users' })
  @ApiOkResponse({ type: PaginatedUsersResponseDto })
  async list(@Query() query: ListUsersQueryDto): Promise<PaginatedUsersResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.listUsersUseCase.execute(page, limit);

    return {
      data: result.users.map(toUserResponseDto),
      meta: { page, limit, total: result.total },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiOkResponse({ type: UserResponseDto })
  async getById(
    @Param() params: UserIdParamDto,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<UserResponseDto> {
    this.assertCanAccessUser(currentUser, params.id);
    const user = await this.getUserUseCase.execute(params.id);
    return toUserResponseDto(user);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create user' })
  @ApiOkResponse({ type: UserResponseDto })
  async create(@Body() dto: CreateUserDto): Promise<UserResponseDto> {
    const user = await this.createUserUseCase.execute(dto);
    return toUserResponseDto(user);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update user' })
  @ApiOkResponse({ type: UserResponseDto })
  async update(
    @Param() params: UserIdParamDto,
    @Body() dto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.updateUserUseCase.execute({ id: params.id, ...dto });
    return toUserResponseDto(user);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete user' })
  async delete(@Param() params: UserIdParamDto): Promise<void> {
    await this.deleteUserUseCase.execute(params.id);
  }

  private assertCanAccessUser(currentUser: JwtPayload, targetUserId: string): void {
    const canAccess =
      currentUser.role === UserRole.ADMIN ||
      currentUser.role === UserRole.MANAGER ||
      currentUser.sub === targetUserId;

    if (!canAccess) {
      throw new ForbiddenException('Insufficient permissions');
    }
  }
}
