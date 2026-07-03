import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DriverService {
  constructor(private readonly prisma: PrismaService) {}

  async createProfile(userId: string, data: { licenseNumber?: string; vehicleType?: string; vehiclePlate?: string; currentStatus?: string; isAvailable?: boolean }) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`User ${userId} not found`);

    return this.prisma.driverProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  }

  getProfile(userId: string) {
    return this.prisma.driverProfile.findUnique({
      where: { userId },
    });
  }
}
