import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TenantGuard } from './tenant.guard';
import { AuditLogService } from '../services/audit-log.service';

describe('TenantGuard', () => {
  let guard: TenantGuard;
  let auditLog: jest.Mocked<AuditLogService>;
  let reflector: Reflector;

  beforeEach(() => {
    auditLog = {
      logCrossTenantAttempt: jest.fn(),
    } as unknown as jest.Mocked<AuditLogService>;
    reflector = new Reflector();
    guard = new TenantGuard(reflector, auditLog);
  });

  const buildContext = (request: Record<string, unknown>): ExecutionContext =>
    ({
      switchToHttp: () => ({
        getRequest: () => request,
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    }) as ExecutionContext;

  it('allows request when path tenant_id matches JWT tenant_id', () => {
    const context = buildContext({
      user: {
        id: 'user-1',
        roles: ['RESTAURANT_OWNER'],
        tenantId: 'tenant-a',
      },
      params: { tenantId: 'tenant-a' },
      method: 'GET',
      originalUrl: '/tenants/tenant-a/menu',
      requestId: 'req-1',
    });

    expect(guard.canActivate(context)).toBe(true);
    expect(auditLog.logCrossTenantAttempt).not.toHaveBeenCalled();
  });

  it('returns 403 and logs audit entry on cross-tenant mismatch', () => {
    const context = buildContext({
      user: {
        id: 'user-1',
        roles: ['RESTAURANT_OWNER'],
        tenantId: 'tenant-a',
      },
      params: { tenantId: 'tenant-b' },
      method: 'GET',
      originalUrl: '/tenants/tenant-b/menu',
      requestId: 'req-cross-tenant',
    });

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    expect(auditLog.logCrossTenantAttempt).toHaveBeenCalledWith({
      requestId: 'req-cross-tenant',
      userId: 'user-1',
      jwtTenantId: 'tenant-a',
      requestedTenantId: 'tenant-b',
      method: 'GET',
      path: '/tenants/tenant-b/menu',
    });
  });

  it('allows platform admins to access any tenant', () => {
    const context = buildContext({
      user: {
        id: 'admin-1',
        roles: ['PLATFORM_ADMIN'],
        tenantId: undefined,
      },
      params: { tenantId: 'tenant-b' },
      method: 'GET',
      originalUrl: '/tenants/tenant-b/menu',
      requestId: 'req-admin',
    });

    expect(guard.canActivate(context)).toBe(true);
    expect(auditLog.logCrossTenantAttempt).not.toHaveBeenCalled();
  });
});
