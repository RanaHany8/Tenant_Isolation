export interface TenantContext {
  userId: string;
  tenantId?: string;
  requestId?: string;
  bypass: boolean;
}

export interface TenantContextSnapshot {
  userId: string;
  tenantId?: string;
  requestId?: string;
  bypass: boolean;
  source: 'jwt' | 'header' | 'none';
}
