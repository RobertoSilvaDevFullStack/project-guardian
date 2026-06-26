import { Controller, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@guardian/shared';
import {
  GetDashboardUseCase,
  GetProjectDashboardUseCase,
} from '../../application/dashboard/dashboard.use-cases';
import { Roles } from '../../infrastructure/auth/auth.decorators';
import {
  GlobalDashboardResponseDto,
  ProjectDashboardParamDto,
  ProjectDashboardResponseDto,
} from './dto/dashboard.dto';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly getDashboardUseCase: GetDashboardUseCase,
    private readonly getProjectDashboardUseCase: GetProjectDashboardUseCase,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Global dashboard statistics' })
  @ApiOkResponse({ type: GlobalDashboardResponseDto })
  async getGlobal(): Promise<GlobalDashboardResponseDto> {
    return this.getDashboardUseCase.execute();
  }

  @Get('projects/:id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Project dashboard statistics' })
  @ApiOkResponse({ type: ProjectDashboardResponseDto })
  async getProject(
    @Param() params: ProjectDashboardParamDto,
  ): Promise<ProjectDashboardResponseDto> {
    return this.getProjectDashboardUseCase.execute(params.id);
  }
}
