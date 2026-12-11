-- First-administrator bootstrap.
--
-- The tenant policy on "Organization" permits INSERT only when the new row's id
-- equals the current tenant — and the first institution has no tenant yet. Rather
-- than weaken that policy, a separate, explicit escape hatch exists: a caller that
-- has already set app.bootstrap = 'on' inside its own transaction may insert one
-- organisation and its OWNER membership. The setting is LOCAL, so it disappears at
-- COMMIT; it grants nothing outside that transaction and nothing at all to reads.

CREATE POLICY bootstrap_insert ON "Organization"
  FOR INSERT
  WITH CHECK (current_setting('app.bootstrap', true) = 'on');

CREATE POLICY bootstrap_insert ON "OrganizationMember"
  FOR INSERT
  WITH CHECK (current_setting('app.bootstrap', true) = 'on');

-- Reads are untouched: the first administrator still sees the institution only
-- because the membership policy already lets a user read their own memberships.
