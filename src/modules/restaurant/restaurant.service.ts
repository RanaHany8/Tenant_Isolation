import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantContextService } from '../../common/services/tenant-context.service';

@Injectable()
export class RestaurantService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantContext: TenantContextService,
  ) {}

  async createProfile(
    userId: string,
    data: {
      employeeCode?: string;
      jobTitle?: string;
      hireDate?: Date;
    },
  ) {
    const tenantId = this.tenantContext.requireTenantId();

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`User ${userId} not found`);

    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException(`Tenant ${tenantId} not found`);

    return this.prisma.tenantDb.restaurantProfile.upsert({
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

  async listTeamMembers() {
    const tenantId = this.tenantContext.requireTenantId();

    const members = await this.prisma.tenantDb.restaurantProfile.findMany({
      where: { tenantId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return {
      tenantId,
      source: 'request-context',
      count: members.length,
      members,
    };
  }
}
