-- Bootstrap also needs READ policies, for a reason worth recording.
--
-- PostgreSQL applies the SELECT policy to the rows returned by INSERT ... RETURNING,
-- and Prisma always uses RETURNING. A policy that allows the INSERT but not the read
-- therefore fails with 42501 even though the WITH CHECK passes. This was found by
-- running the first-administrator bootstrap against the real database.
--
-- The bootstrap flag is LOCAL to one transaction, so these policies grant nothing to
-- a running application; they exist only so the one-time creation of the first
-- institution can read back what it just wrote.

CREATE POLICY bootstrap_select ON "Organization"
  FOR SELECT
  USING (current_setting('app.bootstrap', true) = 'on');

CREATE POLICY bootstrap_select ON "OrganizationMember"
  FOR SELECT
  USING (current_setting('app.bootstrap', true) = 'on');

CREATE POLICY bootstrap_insert ON "AuditLog"
  FOR INSERT
  WITH CHECK (current_setting('app.bootstrap', true) = 'on');

CREATE POLICY bootstrap_select ON "AuditLog"
  FOR SELECT
  USING (current_setting('app.bootstrap', true) = 'on');
