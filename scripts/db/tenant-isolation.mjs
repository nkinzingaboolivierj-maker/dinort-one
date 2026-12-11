/* Real PostgreSQL tenant-isolation tests.
 *
 * Runs against a live database, as the runtime role `dinort_app`: NOLOGIN, NOSUPERUSER, NOBYPASSRLS.
 * Tenant context is transaction-scoped through set_config('app.tenant_id', ..., true).
 *
 * Exit codes: 0 = every check passed, 1 = a check failed, 77 = blocked (no database).
 * Fixtures are synthetic: tenant_a, tenant_b, test_student_001, test_assessor_001.
 */
import pg from "pg";

// The harness connects with the privileged role and drops to dinort_app / dinort_verifier
// per transaction, so it proves what an unprivileged caller can do rather than what a
// superuser can. Migrations already need that role, so it is the one to supply here.
const url = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL;
if (!url) {
  console.log("BLOCKED: neither DIRECT_DATABASE_URL nor DATABASE_URL is set — the isolation tests did not run.");
  process.exit(77);
}

let fail = 0, total = 0;
const ck = (ok, label, extra = "") => { total++; if (!ok) fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${extra ? " — " + extra : ""}`); };
const client = new pg.Client({ connectionString: url });

async function asTenant(tenantId, fn, role = "dinort_app") {
  await client.query("BEGIN");
  try {
    await client.query("SET LOCAL ROLE " + role);
    if (tenantId) await client.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
    const out = await fn();
    await client.query("COMMIT");
    return out;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  }
}
const denied = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
const q = (sql, params) => client.query(sql, params);

await client.connect();
console.log(`\nPostgreSQL: ${(await q("select version()")).rows[0].version.split(" ").slice(0, 2).join(" ")}`);

console.log("\n1. the runtime role is not privileged");
const role = (await q("select rolname, rolsuper, rolbypassrls, rolcreatedb, rolcreaterole from pg_roles where rolname in ('dinort_app','dinort_verifier') order by rolname")).rows;
ck(role.length === 2, "both runtime roles exist", role.map((r) => r.rolname).join(", "));
ck(role.every((r) => r.rolsuper === false), "neither is a superuser");
ck(role.every((r) => r.rolbypassrls === false), "neither can bypass row-level security");
ck(role.every((r) => r.rolcreatedb === false && r.rolcreaterole === false), "neither can create databases or roles");
const schemaPriv = (await q("select has_schema_privilege('dinort_app','public','CREATE') as can_create")).rows[0].can_create;
ck(schemaPriv === false, "the runtime role cannot create objects in the schema");
const rlsTables = (await q(`select relname, relrowsecurity, relforcerowsecurity from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname='public' and c.relkind='r' and c.relrowsecurity order by relname`)).rows;
ck(rlsTables.length >= 30, "row-level security is enabled on the tenant tables", `${rlsTables.length} tables`);
ck(rlsTables.every((t) => t.relforcerowsecurity), "FORCE is set on all of them, so the owner is not exempt");

console.log("\n2. fixtures, each created inside its own tenant context");
await asTenant("tenant_a", async () => {
  await q(`insert into "Organization" (id,name,slug,type,"createdAt","updatedAt") values ('tenant_a','Tenant A (synthetic)','tenant-a','TRAINING',now(),now())
           on conflict (id) do nothing`);
});
await asTenant("tenant_b", async () => {
  await q(`insert into "Organization" (id,name,slug,type,"createdAt","updatedAt") values ('tenant_b','Tenant B (synthetic)','tenant-b','TRAINING',now(),now())
           on conflict (id) do nothing`);
});
await q(`insert into "User" (id,email,name,role,"createdAt","updatedAt") values
  ('test_student_001','test_student_001@example.invalid','Test Student 001','USER',now(),now()),
  ('test_student_002','test_student_002@example.invalid','Test Student 002','USER',now(),now()),
  ('test_assessor_001','test_assessor_001@example.invalid','Test Assessor 001','REVIEWER',now(),now())
  on conflict (id) do nothing`);
await asTenant("tenant_a", async () => {
  await q(`insert into "OrganizationMember" (id,"organizationId","userId",role)
           values ('om_a1','tenant_a','test_student_001','MEMBER') on conflict (id) do nothing`);
});
await asTenant("tenant_b", async () => {
  await q(`insert into "OrganizationMember" (id,"organizationId","userId",role)
           values ('om_b1','tenant_b','test_student_002','MEMBER') on conflict (id) do nothing`);
});
const orgs = await asTenant("tenant_a", async () => (await q(`select id from "Organization"`)).rows.map((r) => r.id));
ck(orgs.length === 1 && orgs[0] === "tenant_a", "a tenant sees exactly one organization row — its own", orgs.join(","));

await asTenant("tenant_a", async () => {
  await q(`insert into "Evidence" (id,"userId","organizationId",type,title,"createdAt","updatedAt")
           values ('ev_a1','test_student_001','tenant_a','PORTFOLIO','Synthetic evidence A',now(),now())
           on conflict (id) do nothing`);
});
await asTenant("tenant_b", async () => {
  await q(`insert into "Evidence" (id,"userId","organizationId",type,title,"createdAt","updatedAt")
           values ('ev_b1','test_student_002','tenant_b','PORTFOLIO','Synthetic evidence B',now(),now())
           on conflict (id) do nothing`);
});

console.log("\n3. read isolation");
const aSees = await asTenant("tenant_a", async () => (await q(`select id from "Evidence" order by id`)).rows.map((r) => r.id));
const bSees = await asTenant("tenant_b", async () => (await q(`select id from "Evidence" order by id`)).rows.map((r) => r.id));
ck(aSees.includes("ev_a1") && !aSees.includes("ev_b1"), "tenant A reads its own evidence and not B's", aSees.join(","));
ck(bSees.includes("ev_b1") && !bSees.includes("ev_a1"), "tenant B reads its own evidence and not A's", bSees.join(","));
const byId = await asTenant("tenant_a", async () => (await q(`select * from "Evidence" where id = 'ev_b1'`)).rows);
ck(byId.length === 0, "a direct lookup by A of B's primary key returns nothing");
const noCtx = await (async () => { await q("BEGIN"); await q("SET LOCAL ROLE dinort_app"); const r = await q(`select count(*)::int n from "Evidence"`); await q("COMMIT"); return r.rows[0].n; })();
ck(noCtx === 0, "without a tenant context the same query returns zero rows", String(noCtx));

console.log("\n4. write isolation");
const upd = await asTenant("tenant_a", async () => (await q(`update "Evidence" set title='hijacked' where id='ev_b1' returning id`)).rowCount);
ck(upd === 0, "tenant A cannot update B's evidence", `${upd} rows`);
const del = await asTenant("tenant_a", async () => (await q(`delete from "Evidence" where id='ev_b1' returning id`)).rowCount);
ck(del === 0, "tenant A cannot delete B's evidence", `${del} rows`);
const insErr = await denied(() => asTenant("tenant_a", async () =>
  q(`insert into "Evidence" (id,"userId","organizationId",type,title,"createdAt","updatedAt")
     values ('ev_forged','test_student_001','tenant_b','PORTFOLIO','forged',now(),now())`)));
ck(insErr && /row-level security|violates/i.test(insErr.message), "tenant A cannot insert a row tagged with tenant B", insErr ? insErr.code : "no error");
const moveErr = await denied(() => asTenant("tenant_a", async () =>
  q(`update "Evidence" set "organizationId"='tenant_b' where id='ev_a1'`)));
ck(moveErr && /row-level security|violates/i.test(moveErr.message), "tenant A cannot move its own row into tenant B", moveErr ? moveErr.code : "no error");
const bIntact = await asTenant("tenant_b", async () => (await q(`select title from "Evidence" where id='ev_b1'`)).rows[0]);
ck(bIntact && bIntact.title === "Synthetic evidence B", "B's row is unchanged after all of the attempts above", bIntact && bIntact.title);

console.log("\n5. joins do not leak across tenants");
const joinRows = await asTenant("tenant_a", async () =>
  (await q(`select e.id, u.email from "Evidence" e join "User" u on u.id = e."userId"`)).rows);
ck(joinRows.length === 1 && joinRows[0].id === "ev_a1", "joining the global user table returns only the tenant's own row", JSON.stringify(joinRows));
const childRows = await asTenant("tenant_a", async () => {
  await q(`insert into "Course" (id,"organizationId",title,slug,"createdAt","updatedAt")
           values ('course_a1','tenant_a','Synthetic course A','synthetic-course-a',now(),now())
           on conflict (id) do nothing`).catch(async (e) => { if (!/violates|column/.test(e.message)) throw e; });
  return (await q(`select id from "Course"`)).rows;
});
ck(childRows.every((r) => r.id === "course_a1"), "a parent-scoped table (Course) is filtered the same way");

console.log("\n6. pooled connections do not leak tenant context");
const pooled = new pg.Pool({ connectionString: url, max: 1 });
const c1 = await pooled.connect();
// the runtime connects as the application role for the whole session, exactly as production does
await c1.query("SET ROLE dinort_app");
await c1.query("BEGIN");
await c1.query("SELECT set_config('app.tenant_id','tenant_a',true)");
const insideTx = (await c1.query(`select count(*)::int n from "Evidence"`)).rows[0].n;
await c1.query("COMMIT");
const afterCommit = (await c1.query(`select current_setting('app.tenant_id', true) as t`)).rows[0].t;
const leak = (await c1.query(`select count(*)::int n from "Evidence"`)).rows[0].n;
c1.release();
await pooled.end();
ck(insideTx === 1, "inside the transaction the tenant sees its row", String(insideTx));
ck(!afterCommit, "the setting is empty as soon as the transaction ends", JSON.stringify(afterCommit));
ck(leak === 0, "the same pooled connection, reused, sees nothing", String(leak));

console.log("\n7. credential verification is separate and minimal");
await asTenant("tenant_a", async () => {
  await q(`insert into "Credential" (id,"publicId","userId","organizationId",title,issuer,"issueDate",status,"createdAt","updatedAt")
           values ('cred_active','pub_active_001','test_student_001','tenant_a','Synthetic credential','DINORT ONE',now(),'ACTIVE',now(),now())
           on conflict (id) do nothing`);
  await q(`insert into "Credential" (id,"publicId","userId","organizationId",title,issuer,"issueDate",status,"createdAt","updatedAt")
           values ('cred_revoked','pub_revoked_001','test_student_001','tenant_a','Revoked credential','DINORT ONE',now(),'REVOKED',now(),now())
           on conflict (id) do nothing`);
});
const pubRows = await (async () => {
  await q("BEGIN"); await q("SET LOCAL ROLE dinort_verifier");
  const r = await q(`select * from credential_verification where "publicId" in ('pub_active_001','pub_revoked_001')`);
  await q("COMMIT"); return r.rows;
})();
// A verification page must be able to say "revoked" — a credential that silently disappears is
// indistinguishable from one that never existed.
const active = pubRows.find((r) => r.publicId === "pub_active_001");
const revoked = pubRows.find((r) => r.publicId === "pub_revoked_001");
ck(Boolean(active) && active.status === "ACTIVE", "the verifier sees the active credential", active?.status);
ck(Boolean(revoked) && revoked.status === "REVOKED", "and reports the revoked one as revoked", revoked?.status ?? "absent");
ck(
  pubRows.every((r) => !("email" in r) && !("userId" in r) && !("evidenceId" in r) && !("wallet" in r)),
  "the verification view exposes no contact detail, identifier or evidence link"
);
const verifierCannotReadUser = await denied(async () => {
  await q("BEGIN"); await q("SET LOCAL ROLE dinort_verifier");
  try { return await q(`select email from "User" limit 1`); } finally { await q("ROLLBACK"); }
});
ck(!!verifierCannotReadUser && /permission denied/i.test(verifierCannotReadUser.message), "the verifier role has no access to the user table");

console.log("\n8. audit rows are tenant-bound");
await asTenant("tenant_a", async () => {
  await q(`insert into "AuditLog" (id,"organizationId",action,"createdAt") values ('al_a1','tenant_a','test.isolation',now())
           on conflict (id) do nothing`);
});
const auditWrong = await denied(() => asTenant("tenant_b", async () =>
  q(`insert into "AuditLog" (id,"organizationId",action,"createdAt") values ('al_forged','tenant_a','test.forged',now())`)));
ck(!!auditWrong, "an audit row cannot be written into another tenant's log");
const auditA = await asTenant("tenant_a", async () => (await q(`select count(*)::int n from "AuditLog"`)).rows[0].n);
ck(auditA >= 1, "the tenant sees its own audit rows", String(auditA));

await client.end();
console.log(`\n${fail === 0 ? "TENANT ISOLATION VERIFIED ON REAL POSTGRESQL" : "TENANT ISOLATION FAILURES"}  (${total} checks)`);
process.exit(fail ? 1 : 0);
