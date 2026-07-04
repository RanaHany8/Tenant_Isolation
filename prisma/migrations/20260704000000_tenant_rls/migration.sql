-- Row Level Security for tenant-scoped tables (PostgreSQL RLS)
ALTER TABLE restaurant_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_profiles FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS restaurant_profiles_tenant_isolation ON restaurant_profiles;

CREATE POLICY restaurant_profiles_tenant_isolation ON restaurant_profiles
  FOR ALL
  USING (
    COALESCE(current_setting('app.rls_bypass', true), 'false') = 'true'
    OR (
      NULLIF(current_setting('app.current_tenant_id', true), '') IS NOT NULL
      AND tenant_id::text = current_setting('app.current_tenant_id', true)
    )
  )
  WITH CHECK (
    COALESCE(current_setting('app.rls_bypass', true), 'false') = 'true'
    OR (
      NULLIF(current_setting('app.current_tenant_id', true), '') IS NOT NULL
      AND tenant_id::text = current_setting('app.current_tenant_id', true)
    )
  );
