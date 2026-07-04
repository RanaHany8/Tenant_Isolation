import { Injectable, Logger } from '@nestjs/common';

export interface CrossTenantAttemptLog {
  requestId?: string;
  userId: string;
  jwtTenantId: string;
  requestedTenantId: string;
  method: string;
  path: string;
}

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger('AuditLog');

  logCrossTenantAttempt(entry: CrossTenantAttemptLog): void {
    this.logger.warn(
      JSON.stringify({
        event: 'cross_tenant_access_denied',
        timestamp: new Date().toISOString(),
        ...entry,
      }),
    );
  }
}
