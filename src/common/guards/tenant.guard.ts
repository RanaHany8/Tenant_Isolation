import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { SKIP_TENANT_GUARD_KEY } from '../decorators/skip-tenant-guard.decorator';
import { AuditLogService } from '../services/audit-log.service';

const PLATFORM_ROLES = new Set(['SUPER_ADMIN', 'PLATFORM_ADMIN']);

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auditLog: AuditLogService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const skip = this.reflector.getAllAndOverride<boolean>(
      SKIP_TENANT_GUARD_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (skip) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    if (user.roles.some((role) => PLATFORM_ROLES.has(role))) {
      return true;
    }

    const jwtTenantId = user.tenantId;
    if (!jwtTenantId) {
      throw new ForbiddenException('No tenant context in token');
    }

    const requestedTenantId = this.extractTenantId(request);
    if (!requestedTenantId) {
      return true;
    }

    if (requestedTenantId !== jwtTenantId) {
      this.auditLog.logCrossTenantAttempt({
        requestId: request.requestId,
        userId: user.id,
        jwtTenantId,
        requestedTenantId,
        method: request.method,
        path: request.originalUrl ?? request.url,
      });

      throw new ForbiddenException('Cross-tenant access denied');
    }

    return true;
  }

  private extractTenantId(request: Request): string | undefined {
    const params = request.params ?? {};

    if (typeof params.tenantId === 'string' && params.tenantId.length > 0) {
      return params.tenantId;
    }

    const body = request.body ?? {};

    if (typeof body.tenantId === 'string' && body.tenantId.length > 0) {
      return body.tenantId;
    }

    if (typeof body.tenant_id === 'string' && body.tenant_id.length > 0) {
      return body.tenant_id;
    }

    return undefined;
  }
}
