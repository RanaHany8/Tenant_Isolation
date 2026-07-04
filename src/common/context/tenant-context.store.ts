import { AsyncLocalStorage } from 'async_hooks';
import { TenantContext, TenantContextSnapshot } from './tenant-context.types';

const storage = new AsyncLocalStorage<TenantContext>();

export class TenantContextStore {
  static run<T>(context: TenantContext, callback: () => T): T {
    return storage.run(context, callback);
  }

  static get(): TenantContext | undefined {
    return storage.getStore();
  }

  static getTenantId(): string | undefined {
    return storage.getStore()?.tenantId;
  }

  static isBypass(): boolean {
    return storage.getStore()?.bypass ?? false;
  }

  static snapshot(): TenantContextSnapshot | null {
    const context = storage.getStore();
    if (!context) {
      return null;
    }

    return {
      userId: context.userId,
      tenantId: context.tenantId,
      requestId: context.requestId,
      bypass: context.bypass,
      source: context.tenantId ? (context.bypass ? 'header' : 'jwt') : 'none',
    };
  }
}
