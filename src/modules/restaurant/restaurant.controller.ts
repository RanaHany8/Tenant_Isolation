import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RestaurantService } from './restaurant.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { CreateRestaurantProfileDto } from './dto/create-restaurant-profile.dto';

@ApiTags('restaurant')
@Controller('restaurant')
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @Get('team/members')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List restaurant team members scoped by JWT tenant context',
  })
  listTeamMembers() {
    return this.restaurantService.listTeamMembers();
  }

  @Post(':userId/profile')
  @UseGuards(JwtAuthGuard, TenantGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Create or update restaurant profile using JWT tenant context for DB writes',
  })
  createProfile(
    @Param('userId') userId: string,
    @Body() body: CreateRestaurantProfileDto,
  ) {
    return this.restaurantService.createProfile(userId, {
      employeeCode: body.employeeCode,
      jobTitle: body.jobTitle,
      hireDate: body.hireDate ? new Date(body.hireDate) : undefined,
    });
  }

  @Get(':userId/profile')
  @ApiOperation({ summary: 'Get restaurant profile by user ID' })
  getProfile(@Param('userId') userId: string) {
    return this.restaurantService.getProfile(userId);
  }
}
