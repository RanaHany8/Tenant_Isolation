import { TenantContextStore } from './tenant-context.store';

describe('TenantContextStore', () => {
  it('isolates tenant context per async scope', async () => {
    const results: Array<string | undefined> = [];

    await Promise.all([
      Promise.resolve().then(() =>
        TenantContextStore.run(
          { userId: 'u1', tenantId: 'tenant-a', bypass: false },
          () => {
            results.push(TenantContextStore.getTenantId());
          },
        ),
      ),
      Promise.resolve().then(() =>
        TenantContextStore.run(
          { userId: 'u2', tenantId: 'tenant-b', bypass: false },
          () => {
            results.push(TenantContextStore.getTenantId());
          },
        ),
      ),
    ]);

    expect(results).toEqual(expect.arrayContaining(['tenant-a', 'tenant-b']));
  });
});
