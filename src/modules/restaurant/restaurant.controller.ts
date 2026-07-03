import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { RestaurantService } from './restaurant.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('restaurant')
@Controller('restaurant')
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @Post(':userId/profile')
  @ApiOperation({ summary: 'Create or update restaurant profile for a user' })
  createProfile(
    @Param('userId') userId: string,
    @Body() body: { tenantId: string; employeeCode?: string; jobTitle?: string; hireDate?: Date },
  ) {
    return this.restaurantService.createProfile(userId, body.tenantId, {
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
