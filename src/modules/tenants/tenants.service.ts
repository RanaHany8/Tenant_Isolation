import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantContextService } from '../../common/services/tenant-context.service';

@Injectable()
export class TenantsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantContext: TenantContextService,
  ) {}

  create(data: { name: string }) {
    return this.prisma.tenant.create({ data });
  }

  findAll() {
    return this.prisma.tenant.findMany();
  }

  findOne(id: string) {
    return this.prisma.tenant.findUnique({ where: { id } });
  }

  getMenu() {
    const tenantId = this.tenantContext.requireTenantId();

    return {
      tenantId,
      source: 'request-context',
      items: [
        { id: '1', name: 'Koshari', price: 45, available: true },
        { id: '2', name: 'Ful Medames', price: 25, available: true },
      ],
    };
  }

  getCurrentContext() {
    return this.tenantContext.snapshot();
  }
}
