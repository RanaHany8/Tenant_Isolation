import { TenantContextStore } from '../common/context/tenant-context.store';

const WHERE_OPERATIONS = new Set([
  'findMany',
  'findFirst',
  'findUnique',
  'count',
  'aggregate',
  'groupBy',
  'update',
  'updateMany',
  'delete',
  'deleteMany',
]);

export function createTenantScopingExtension() {
  return {
    name: 'tenant-scoping',
    query: {
      restaurantProfile: {
        async $allOperations({ operation, args, query }) {
          const context = TenantContextStore.get();

          if (!context || context.bypass || !context.tenantId) {
            return query(args);
          }

          if (WHERE_OPERATIONS.has(operation)) {
            args.where = {
              ...(args.where ?? {}),
              tenantId: context.tenantId,
            };
          }

          if (operation === 'create') {
            args.data = {
              ...args.data,
              tenantId: context.tenantId,
            };
          }

          if (operation === 'createMany') {
            if (Array.isArray(args.data)) {
              args.data = args.data.map((row) => ({
                ...row,
                tenantId: context.tenantId,
              }));
            }
          }

          if (operation === 'upsert') {
            args.where = {
              ...(args.where ?? {}),
              tenantId: context.tenantId,
            };
            args.create = {
              ...args.create,
              tenantId: context.tenantId,
            };
            args.update = {
              ...args.update,
              tenantId: context.tenantId,
            };
          }

          return query(args);
        },
      },
    },
  };
}
