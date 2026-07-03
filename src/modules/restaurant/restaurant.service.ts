import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class RestaurantService {
  constructor(private readonly prisma: PrismaService) {}

  async createProfile(userId: string, tenantId: string, data: { employeeCode?: string; jobTitle?: string; hireDate?: Date }) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`User ${userId} not found`);

    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException(`Tenant ${tenantId} not found`);

    return this.prisma.restaurantProfile.upsert({
      where: { userId },
      update: { ...data, tenantId },
      create: { userId, tenantId, ...data },
    });
  }

  getProfile(userId: string) {
    return this.prisma.restaurantProfile.findUnique({
      where: { userId },
      include: { tenant: true },
    });
  }
}
