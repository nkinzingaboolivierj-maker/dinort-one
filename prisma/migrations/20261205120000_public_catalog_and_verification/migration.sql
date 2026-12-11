-- Public surfaces that must work without a session.
--
-- Found by running the seeded demonstration database: the tenant policies were doing their job so
-- well that the public catalogue and the credential verification page returned nothing at all to an
-- anonymous visitor. Isolation is not the same thing as invisibility, and a marketplace nobody can
-- browse, and a credential nobody can check, are not secure — they are broken.
--
-- Two narrow additions:
--   1. published catalogue rows are readable by anyone; unpublished rows stay private to their
--      institution, and every write remains tenant-bound;
--   2. the verification view is granted to the runtime role and now reports a revoked or expired
--      credential as revoked or expired instead of pretending it does not exist.

CREATE POLICY catalog_public_read ON "Course"
  FOR SELECT USING (status = 'PUBLISHED');

CREATE POLICY catalog_public_read ON "Mission"
  FOR SELECT USING (status = 'PUBLISHED');

CREATE POLICY catalog_public_read ON "Opportunity"
  FOR SELECT USING (status = 'OPEN');

-- The holder's chosen display name belongs on a credential; contact details, wallet addresses and
-- evidence links do not.
CREATE OR REPLACE VIEW credential_verification AS
  SELECT c."publicId",
         c.title,
         c.issuer,
         c."issueDate",
         c.status,
         c."verificationUrl",
         c."organizationId",
         COALESCE(p."displayName", u.name) AS holder
  FROM "Credential" c
  JOIN "User" u ON u.id = c."userId"
  LEFT JOIN "Profile" p ON p."userId" = u.id
  WHERE c.status <> 'SUPERSEDED';

GRANT SELECT ON credential_verification TO dinort_verifier;
GRANT SELECT ON credential_verification TO dinort_app;
