-- Tenant isolation: a tenant column on every tenant-owned table, PostgreSQL row-level security,
-- and a runtime role that is neither owner nor BYPASSRLS.
--
-- Expand phase only: columns are added nullable so existing rows stay valid, and every read path is
-- already scoped by policy. A later, separate migration can make them NOT NULL once all writers set
-- them. Nothing here drops or rewrites existing data.

-- ── 1. tenant column (expand) ─────────────────────────────────────────────────────────────
ALTER TABLE "Enrollment"            ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "Submission"            ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "Evidence"              ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "Assessment"            ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "Credential"            ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "Project"               ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "ProjectFile"           ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "Placement"             ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "Application"           ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "Report"                ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "AuditLog"              ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "MediaAsset"            ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "TutorThread"           ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "PortfolioReel"         ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "Experience"            ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "Mentorship"            ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "UserSkill"             ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "QuizAttempt"           ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "LessonTaskSubmission"  ADD COLUMN IF NOT EXISTS "organizationId" TEXT;
ALTER TABLE "AiTask"                ADD COLUMN IF NOT EXISTS "organizationId" TEXT;

CREATE INDEX IF NOT EXISTS "Enrollment_organizationId_idx"           ON "Enrollment"("organizationId");
CREATE INDEX IF NOT EXISTS "Submission_organizationId_idx"           ON "Submission"("organizationId");
CREATE INDEX IF NOT EXISTS "Evidence_organizationId_idx"             ON "Evidence"("organizationId");
CREATE INDEX IF NOT EXISTS "Assessment_organizationId_idx"           ON "Assessment"("organizationId");
CREATE INDEX IF NOT EXISTS "Credential_organizationId_idx"           ON "Credential"("organizationId");
CREATE INDEX IF NOT EXISTS "Project_organizationId_idx"              ON "Project"("organizationId");
CREATE INDEX IF NOT EXISTS "ProjectFile_organizationId_idx"          ON "ProjectFile"("organizationId");
CREATE INDEX IF NOT EXISTS "Placement_organizationId_idx"            ON "Placement"("organizationId");
CREATE INDEX IF NOT EXISTS "Application_organizationId_idx"          ON "Application"("organizationId");
CREATE INDEX IF NOT EXISTS "Report_organizationId_idx"               ON "Report"("organizationId");
CREATE INDEX IF NOT EXISTS "AuditLog_organizationId_idx"             ON "AuditLog"("organizationId");
CREATE INDEX IF NOT EXISTS "MediaAsset_organizationId_idx"           ON "MediaAsset"("organizationId");
CREATE INDEX IF NOT EXISTS "TutorThread_organizationId_idx"          ON "TutorThread"("organizationId");
CREATE INDEX IF NOT EXISTS "PortfolioReel_organizationId_idx"        ON "PortfolioReel"("organizationId");
CREATE INDEX IF NOT EXISTS "Experience_organizationId_idx"           ON "Experience"("organizationId");
CREATE INDEX IF NOT EXISTS "Mentorship_organizationId_idx"           ON "Mentorship"("organizationId");
CREATE INDEX IF NOT EXISTS "UserSkill_organizationId_idx"            ON "UserSkill"("organizationId");
CREATE INDEX IF NOT EXISTS "QuizAttempt_organizationId_idx"          ON "QuizAttempt"("organizationId");
CREATE INDEX IF NOT EXISTS "LessonTaskSubmission_organizationId_idx" ON "LessonTaskSubmission"("organizationId");
CREATE INDEX IF NOT EXISTS "AiTask_organizationId_idx"               ON "AiTask"("organizationId");

-- backfill from an existing membership where one exists (idempotent, no invented values)
UPDATE "Evidence" e SET "organizationId" = m."organizationId"
  FROM "OrganizationMember" m WHERE m."userId" = e."userId" AND e."organizationId" IS NULL;
UPDATE "Enrollment" e SET "organizationId" = m."organizationId"
  FROM "OrganizationMember" m WHERE m."userId" = e."userId" AND e."organizationId" IS NULL;

-- ── 2. tenant context ────────────────────────────────────────────────────────────────────
-- Transaction-scoped: `SET LOCAL app.tenant_id = ...` inside a transaction. A pooled connection
-- that returns to the pool has no tenant, and therefore sees nothing.
CREATE OR REPLACE FUNCTION app_current_tenant() RETURNS text
  LANGUAGE sql STABLE AS $$
    SELECT nullif(current_setting('app.tenant_id', true), '')
  $$;

CREATE OR REPLACE FUNCTION app_has_tenant() RETURNS boolean
  LANGUAGE sql STABLE AS $$ SELECT app_current_tenant() IS NOT NULL $$;

-- ── 3. runtime roles ─────────────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dinort_app') THEN
    CREATE ROLE dinort_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dinort_verifier') THEN
    CREATE ROLE dinort_verifier NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
END $$;

GRANT USAGE ON SCHEMA public TO dinort_app, dinort_verifier;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO dinort_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO dinort_app;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO dinort_verifier;

-- ── 4. row-level security ────────────────────────────────────────────────────────────────
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'Enrollment','Submission','Evidence','Assessment','Credential','Project','ProjectFile',
    'Placement','Application','Report','AuditLog','MediaAsset','TutorThread','PortfolioReel',
    'Experience','Mentorship','UserSkill','QuizAttempt','LessonTaskSubmission','AiTask',
    'Course','Mission','Opportunity','OrganizationMember'
  ] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I', t);
    EXECUTE format($p$
      CREATE POLICY tenant_isolation ON %I
        USING ("organizationId" = app_current_tenant())
        WITH CHECK ("organizationId" = app_current_tenant())
    $p$, t);
  END LOOP;
END $$;

-- The tenant register itself: an institution sees only its own row.
ALTER TABLE "Organization" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Organization" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_self ON "Organization";
CREATE POLICY tenant_self ON "Organization"
  USING (id = app_current_tenant())
  WITH CHECK (id = app_current_tenant());

-- Child tables without their own tenant column inherit the parent's scope through an EXISTS check.
DO $$
DECLARE spec text;
BEGIN
  FOREACH spec IN ARRAY ARRAY[
    'Module|EXISTS (SELECT 1 FROM "Course" p WHERE p.id = "Module"."courseId" AND p."organizationId" = app_current_tenant())',
    'Lesson|EXISTS (SELECT 1 FROM "Module" m JOIN "Course" c ON c.id = m."courseId" WHERE m.id = "Lesson"."moduleId" AND c."organizationId" = app_current_tenant())',
    'LessonResource|EXISTS (SELECT 1 FROM "Lesson" l JOIN "Module" m ON m.id = l."moduleId" JOIN "Course" c ON c.id = m."courseId" WHERE l.id = "LessonResource"."lessonId" AND c."organizationId" = app_current_tenant())',
    'ProjectTask|EXISTS (SELECT 1 FROM "Project" p WHERE p.id = "ProjectTask"."projectId" AND p."organizationId" = app_current_tenant())',
    'ProjectMilestone|EXISTS (SELECT 1 FROM "Project" p WHERE p.id = "ProjectMilestone"."projectId" AND p."organizationId" = app_current_tenant())',
    'ProjectMember|EXISTS (SELECT 1 FROM "Project" p WHERE p.id = "ProjectMember"."projectId" AND p."organizationId" = app_current_tenant())',
    'OpportunitySkill|EXISTS (SELECT 1 FROM "Opportunity" o WHERE o.id = "OpportunitySkill"."opportunityId" AND o."organizationId" = app_current_tenant())'
  ] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', split_part(spec, '|', 1));
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', split_part(spec, '|', 1));
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I', split_part(spec, '|', 1));
    EXECUTE format('CREATE POLICY tenant_isolation ON %I USING (%s) WITH CHECK (%s)',
      split_part(spec, '|', 1), split_part(spec, '|', 2), split_part(spec, '|', 2));
  END LOOP;
END $$;

-- ── 5. public credential verification ────────────────────────────────────────────────────
-- A verifier may read the minimum needed to confirm a credential, and only while it is ACTIVE.
CREATE OR REPLACE VIEW credential_verification AS
  SELECT c."publicId", c.title, c.issuer, c."issueDate", c.status, c."verificationUrl", c."organizationId"
  FROM "Credential" c
  WHERE c.status = 'ACTIVE';

GRANT SELECT ON credential_verification TO dinort_verifier;
