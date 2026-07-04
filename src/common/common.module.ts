import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TenantGuard } from './guards/tenant.guard';
import { AuditLogService } from './services/audit-log.service';
import { TenantContextService } from './services/tenant-context.service';
import { TenantContextInterceptor } from './interceptors/tenant-context.interceptor';

@Global()
@Module({
  providers: [
    AuditLogService,
    TenantGuard,
    TenantContextService,
    {
      provide: APP_INTERCEPTOR,
      useClass: TenantContextInterceptor,
    },
  ],
  exports: [AuditLogService, TenantGuard, TenantContextService],
})
export class CommonModule {}
