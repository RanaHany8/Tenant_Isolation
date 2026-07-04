import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';
import { TenantContextStore } from '../context/tenant-context.store';
import { TenantContext } from '../context/tenant-context.types';

const PLATFORM_ROLES = new Set(['SUPER_ADMIN', 'PLATFORM_ADMIN']);

@Injectable()
export class TenantContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user;

    if (!user) {
      return next.handle();
    }

    const bypass = user.roles.some((role) => PLATFORM_ROLES.has(role));
    const headerTenantId = this.readHeaderTenantId(request);
    const tenantId = bypass
      ? (headerTenantId ?? user.tenantId)
      : user.tenantId;

    const tenantContext: TenantContext = {
      userId: user.id,
      tenantId,
      requestId: request.requestId,
      bypass,
    };

    return new Observable((subscriber) => {
      TenantContextStore.run(tenantContext, () => {
        next.handle().subscribe({
          next: (value) => subscriber.next(value),
          error: (error) => subscriber.error(error),
          complete: () => subscriber.complete(),
        });
      });
    });
  }

  private readHeaderTenantId(request: Request): string | undefined {
    const headerValue = request.headers['x-tenant-id'];
    if (typeof headerValue === 'string' && headerValue.length > 0) {
      return headerValue;
    }
    return undefined;
  }
}
