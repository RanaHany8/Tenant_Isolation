import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '../generated/client/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { TenantContextStore } from '../common/context/tenant-context.store';
import { createTenantScopeExtension } from './tenant-scope.extension';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private pool: Pool;
  readonly tenantDb: PrismaClient;

  constructor(configService: ConfigService) {
    const databaseUrl = configService.getOrThrow<string>('DATABASE_URL');
    const pool = new Pool({ connectionString: databaseUrl });
    const adapter = new PrismaPg(pool);

    super({ adapter });
    this.pool = pool;
    this.tenantDb = this.$extends(
      createTenantScopeExtension(() => this.applyTenantSession()),
    ) as unknown as PrismaClient;
  }

  async applyTenantSession(): Promise<void> {
    if (TenantContextStore.isBypass()) {
      await this.$executeRaw`SELECT set_config('app.rls_bypass', 'true', true)`;
      return;
    }

    const tenantId = TenantContextStore.getTenantId();
    if (tenantId) {
      await this.$executeRaw`SELECT set_config('app.current_tenant_id', ${tenantId}, true)`;
    }
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }
}
