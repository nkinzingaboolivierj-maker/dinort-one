/* Production smoke test against a running instance.
 * Usage: node scripts/smoke.mjs http://127.0.0.1:3000
 * Exit 0 only when every check passes. No secrets are printed. */
const base = (process.argv[2] || process.env.SMOKE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
let fail = 0, total = 0;
const ck = (ok, label, extra = "") => { total++; if (!ok) fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${extra ? " — " + extra : ""}`); };

async function hit(path) {
  const started = Date.now();
  const res = await fetch(base + path, { redirect: "manual" });
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, text, json, ms: Date.now() - started };
}

console.log(`\nsmoke against ${base}`);
for (const p of ["/", "/signin", "/api/v1/health/live"]) {
  const r = await hit(p);
  ck(r.status === 200, `GET ${p} responds 200`, `${r.status} · ${r.ms}ms`);
}
const ready = await hit("/api/v1/health/ready");
ck(ready.status === 200 && ready.json?.data?.checks?.database?.ok === true, "readiness reports the database as reachable", `${ready.status}`);
ck(!/postgres:\/\/|password|host=/i.test(ready.text), "the readiness response leaks no connection detail");

const unauth = await hit("/api/v1/user/me");
ck(unauth.status === 401, "an unauthenticated API call is refused with 401", `${unauth.status}`);
ck(unauth.json?.success === false && !JSON.stringify(unauth.json).match(/@/), "the refusal carries no data and no email");

const orgs = await hit("/api/v1/organizations");
ck(orgs.status === 401, "tenant listing without a session is refused", `${orgs.status}`);

const files = await hit("/api/v1/files/uploads/test_student_001/evidence.pdf");
ck(files.status === 401, "a private stored file requires a session", `${files.status}`);

const passport = await hit("/api/v1/passport/does_not_exist");
ck(passport.status === 404, "an unknown passport answers 404", `${passport.status}`);

const publicPage = await hit("/");
ck(/DINORT/i.test(publicPage.text), "the public page carries the product identity");
ck(!/Aspire|\bINES\b|\bUMST\b|\bNPSC\b/i.test(publicPage.text), "the public page carries no customer identity");
ck(/DINORT ONE/.test(publicPage.text), "the DINORT ONE brand is present on the served page");

console.log(`\n${fail === 0 ? "SMOKE PASSED" : "SMOKE FAILED"}  (${total} checks)`);
process.exit(fail ? 1 : 0);
