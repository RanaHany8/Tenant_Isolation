import { ForbiddenException, Injectable } from '@nestjs/common';
import { TenantContextStore } from '../context/tenant-context.store';
import { TenantContextSnapshot } from '../context/tenant-context.types';

@Injectable()
export class TenantContextService {
  getTenantId(): string | undefined {
    return TenantContextStore.getTenantId();
  }

  requireTenantId(): string {
    const tenantId = TenantContextStore.getTenantId();
    if (!tenantId) {
      throw new ForbiddenException('Tenant context is required for this operation');
    }
    return tenantId;
  }

  isBypass(): boolean {
    return TenantContextStore.isBypass();
  }

  snapshot(): TenantContextSnapshot | null {
    return TenantContextStore.snapshot();
  }
}
