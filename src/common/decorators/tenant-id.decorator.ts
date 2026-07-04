import {
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { TenantContextStore } from '../context/tenant-context.store';

export const TenantId = createParamDecorator(
  (_data: unknown, _ctx: ExecutionContext): string => {
    const tenantId = TenantContextStore.getTenantId();
    if (!tenantId) {
      throw new ForbiddenException('Tenant context is required for this operation');
    }
    return tenantId;
  },
);
