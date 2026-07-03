import { Controller, Get, Post, Param } from '@nestjs/common';
import { PlatformService } from './platform.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('platform')
@Controller('platform')
export class PlatformController {
  constructor(private readonly platformService: PlatformService) {}

  @Post(':userId/profile')
  @ApiOperation({ summary: 'Create platform admin profile for a user' })
  createProfile(@Param('userId') userId: string) {
    return this.platformService.createProfile(userId);
  }

  @Get(':userId/profile')
  @ApiOperation({ summary: 'Get platform admin profile by user ID' })
  getProfile(@Param('userId') userId: string) {
    return this.platformService.getProfile(userId);
  }
}
