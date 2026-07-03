import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PlatformService {
  constructor(private readonly prisma: PrismaService) {}

  async createProfile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`User ${userId} not found`);

    return this.prisma.platformAdminProfile.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  getProfile(userId: string) {
    return this.prisma.platformAdminProfile.findUnique({
      where: { userId },
    });
  }
}
