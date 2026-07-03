import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { DriverService } from './driver.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('driver')
@Controller('driver')
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  @Post(':userId/profile')
  @ApiOperation({ summary: 'Create or update driver profile for a user' })
  createProfile(
    @Param('userId') userId: string,
    @Body() body: { licenseNumber?: string; vehicleType?: string; vehiclePlate?: string; currentStatus?: string; isAvailable?: boolean },
  ) {
    return this.driverService.createProfile(userId, body);
  }

  @Get(':userId/profile')
  @ApiOperation({ summary: 'Get driver profile by user ID' })
  getProfile(@Param('userId') userId: string) {
    return this.driverService.getProfile(userId);
  }
}
