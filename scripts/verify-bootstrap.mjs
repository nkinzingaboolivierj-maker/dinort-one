#!/usr/bin/env node
/**
 * Verifies the first-administrator bootstrap end to end against a real database.
 *
 *   DIRECT_DATABASE_URL=postgresql://<owner>…  DATABASE_URL=postgresql://<runtime>…  node scripts/verify-bootstrap.mjs
 *
 * It creates a throwaway administrator and institution, checks what was actually
 * written, checks that a second run is refused, checks that the application role
 * cannot see the institution without a tenant, then removes every row it created.
 */
import { spawnSync } from "node:child_process";
import process from "node:process";
import { Client } from "pg";
import bcrypt from "bcryptjs";

const OWNER = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL;
const RUNTIME = process.env.DATABASE_URL;
const EMAIL = "bootstrap_verify@example.test";
const SLUG = "bootstrap-verify-institution";

let checks = 0;
const failures = [];
const ck = (ok, label, detail = "") => {
  checks++;
  if (!ok) failures.push(`${label}${detail ? ` — ${detail}` : ""}`);
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
};

const runScript = (args) =>
  spawnSync(process.execPath, ["scripts/create-admin.mjs", ...args], {
    encoding: "utf8",
    env: { ...process.env },
  });

const owner = new Client({ connectionString: OWNER });
const cleanup = async () => {
  await owner.query(`DELETE FROM "AuditLog" WHERE action = 'admin.bootstrap'`);
  await owner.query(
    `DELETE FROM "OrganizationMember" WHERE "userId" IN (SELECT id FROM "User" WHERE email = $1)`,
    [EMAIL]
  );
  await owner.query(`DELETE FROM "User" WHERE email = $1`, [EMAIL]);
  await owner.query(`DELETE FROM "Organization" WHERE slug = $1`, [SLUG]);
};

const main = async () => {
  if (!OWNER || !RUNTIME) {
    console.log("  ⏸ BLOCKED — DATABASE_URL / DIRECT_DATABASE_URL not configured");
    process.exit(77);
  }
  await owner.connect();
  await cleanup();

  // 1. it refuses to invent an administrator
  const bare = runScript([]);
  ck(bare.status === 2, "no arguments prints usage and exits 2", `exit ${bare.status}`);
  const noEmail = runScript(["--name", "Somebody"]);
  ck(noEmail.status === 1 && /--email is required/.test(noEmail.stderr), "refuses without --email");
  ck(!/password\s*[:=]\s*\S+/i.test(bare.stdout), "usage mentions no default password");

  // 2. a dry run writes nothing
  const dry = runScript(["--email", EMAIL, "--org", "Bootstrap Verify", "--slug", SLUG, "--dry-run"]);
  ck(dry.status === 0 && /DRY RUN OK/.test(dry.stdout), "dry run completes");
  const afterDry = await owner.query(`SELECT count(*)::int AS n FROM "User" WHERE email = $1`, [EMAIL]);
  ck(afterDry.rows[0].n === 0, "dry run leaves no user behind");

  // 3. the real thing
  const real = runScript([
    "--email", EMAIL, "--name", "Bootstrap Verify", "--org", "Bootstrap Verify", "--slug", SLUG,
  ]);
  ck(real.status === 0, "bootstrap succeeds", `exit ${real.status}`);
  const password = (real.stdout.match(/^\s{2}([A-Za-z0-9]{16,})$/m) || [])[1];
  ck(Boolean(password), "a generated password is printed once");
  ck(!/admin|password123|changeme/i.test(password || ""), "the password is random, not a default");

  const user = await owner.query(
    `SELECT id, role, "emailVerified", "passwordHash" FROM "User" WHERE email = $1`,
    [EMAIL]
  );
  ck(user.rowCount === 1, "the administrator row exists");
  const u = user.rows[0];
  ck(u.role === "ADMIN", "role is ADMIN", u.role);
  ck(Boolean(u.emailVerified), "the address is marked verified");
  ck(u.passwordHash.startsWith("$2a$12$") || u.passwordHash.startsWith("$2b$12$"), "stored as a bcrypt hash, cost 12");
  ck(!u.passwordHash.includes(password || "x"), "the plaintext is not stored");
  ck(await bcrypt.compare(password, u.passwordHash), "the printed password verifies against the hash");

  const member = await owner.query(
    `SELECT m.role, o."name" FROM "OrganizationMember" m
       JOIN "Organization" o ON o.id = m."organizationId"
      WHERE m."userId" = $1`,
    [u.id]
  );
  ck(member.rowCount === 1 && member.rows[0].role === "OWNER", "is OWNER of the institution it created");

  const audit = await owner.query(
    `SELECT metadata FROM "AuditLog" WHERE action = 'admin.bootstrap' ORDER BY "createdAt" DESC LIMIT 1`
  );
  ck(audit.rowCount === 1 && audit.rows[0].metadata.method === "scripts/create-admin.mjs",
    "the bootstrap is audited with its method");

  // 4. the application role cannot see it without a tenant
  const runtime = new Client({ connectionString: RUNTIME });
  await runtime.connect();
  const hidden = await runtime.query(`SELECT count(*)::int AS n FROM "Organization" WHERE slug = $1`, [SLUG]);
  ck(hidden.rows[0].n === 0, "the runtime role cannot read the institution without a tenant");
  // "User" is deliberately a global identity table with no RLS: sign-in has to find an
  // account by address before any session, and therefore before any tenant, exists.
  // The consequence is that every route returning user fields must scope them by the
  // session, not by the table.
  const visibleUser = await runtime.query(`SELECT count(*)::int AS n FROM "User" WHERE email = $1`, [EMAIL]);
  ck(visibleUser.rows[0].n === 1, "the identity table is global (no RLS), as designed for sign-in");
  const hiddenLink = await runtime.query(
    `SELECT count(*)::int AS n FROM "OrganizationMember" WHERE "userId" = (SELECT id FROM "User" WHERE email = $1)`,
    [EMAIL]
  );
  ck(hiddenLink.rows[0].n === 0, "but the membership that links it to the institution stays hidden");
  await runtime.end();

  // 5. a second run is refused rather than overwriting
  const again = runScript(["--email", EMAIL]);
  ck(again.status === 1 && /already exists|administrator\(s\) already exist/.test(again.stderr),
    "a second bootstrap for the same address is refused");

  await cleanup();
  const gone = await owner.query(`SELECT count(*)::int AS n FROM "User" WHERE email = $1`, [EMAIL]);
  ck(gone.rows[0].n === 0, "cleanup removed every row it created");

  await owner.end();
  if (failures.length) {
    console.log(`\nBOOTSTRAP FAILURES  (${checks} checks)`);
    for (const f of failures) console.log("  -", f);
    process.exit(1);
  }
  console.log(`\nFIRST-ADMIN BOOTSTRAP VERIFIED  (${checks} checks)`);
};

main().catch(async (e) => {
  console.error("bootstrap verification failed:", e.message);
  try { await cleanup(); await owner.end(); } catch {}
  process.exit(1);
});
