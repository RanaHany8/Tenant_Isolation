import { Prisma } from '../generated/client/client';
import { TenantContextStore } from '../common/context/tenant-context.store';

type SessionApplier = () => Promise<void>;

export function createTenantScopeExtension(applySession: SessionApplier) {
  return Prisma.defineExtension({
    query: {
      restaurantProfile: {
        async $allOperations({ operation, args, query }) {
          const tenantId = TenantContextStore.getTenantId();
          const bypass = TenantContextStore.isBypass();

          if (tenantId || bypass) {
            await applySession();
          }

          if (tenantId && !bypass) {
            if (operation === 'findMany' || operation === 'findFirst') {
              args.where = { ...(args.where ?? {}), tenantId };
            }
          }

          return query(args);
        },
      },
    },
  });
}
