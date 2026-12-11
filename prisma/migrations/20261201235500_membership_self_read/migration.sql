-- A signed-in user must be able to discover which institutions they belong to *before* a tenant is
-- chosen. That read is scoped to their own membership rows, never to an institution's whole roster.
CREATE OR REPLACE FUNCTION app_current_user() RETURNS text
  LANGUAGE sql STABLE AS $$
    SELECT nullif(current_setting('app.user_id', true), '')
  $$;

DROP POLICY IF EXISTS membership_self_read ON "OrganizationMember";
CREATE POLICY membership_self_read ON "OrganizationMember"
  FOR SELECT
  USING ("userId" = app_current_user());

-- The same rule for the tenant row itself, so the member can see the name of their own institution.
DROP POLICY IF EXISTS organization_member_read ON "Organization";
CREATE POLICY organization_member_read ON "Organization"
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM "OrganizationMember" m
    WHERE m."organizationId" = "Organization".id AND m."userId" = app_current_user()
  ));
