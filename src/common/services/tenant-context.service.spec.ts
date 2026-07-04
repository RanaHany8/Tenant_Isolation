import { ForbiddenException } from '@nestjs/common';
import { TenantContextStore } from '../context/tenant-context.store';
import { TenantContextService } from './tenant-context.service';

describe('TenantContextService', () => {
  const service = new TenantContextService();

  it('returns tenant id from AsyncLocalStorage context', () => {
    TenantContextStore.run(
      {
        userId: 'user-1',
        tenantId: 'tenant-a',
        bypass: false,
      },
      () => {
        expect(service.getTenantId()).toBe('tenant-a');
        expect(service.requireTenantId()).toBe('tenant-a');
      },
    );
  });

  it('throws when tenant context is missing', () => {
    expect(() => service.requireTenantId()).toThrow(ForbiddenException);
  });

  it('returns snapshot with jwt source', () => {
    TenantContextStore.run(
      {
        userId: 'user-1',
        tenantId: 'tenant-a',
        requestId: 'req-1',
        bypass: false,
      },
      () => {
        expect(service.snapshot()).toEqual({
          userId: 'user-1',
          tenantId: 'tenant-a',
          requestId: 'req-1',
          bypass: false,
          source: 'jwt',
        });
      },
    );
  });
});
