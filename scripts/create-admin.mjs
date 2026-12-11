#!/usr/bin/env node
/**
 * First-administrator bootstrap.
 *
 * There is no default administrator and no default password anywhere in this
 * repository. The first account is created here, once, by whoever holds the
 * database credentials, and the password is generated locally and printed once.
 *
 *   node scripts/create-admin.mjs --email ops@example.com --name "Ops" \
 *        [--org "Institution name" --slug institution-slug --type university]
 *        [--dry-run]
 *
 * Guarantees:
 *   • refuses to run without --email; no value is assumed
 *   • refuses if the address already exists, or if an ADMIN already exists and --force is absent
 *   • generates the temporary password with crypto.randomBytes; it is never written to the database
 *   • stores only a bcrypt hash (cost 12); the plaintext is printed to stdout exactly once
 *   • --dry-run performs every check and rolls the transaction back
 *   • requires a real DATABASE_URL: it will not touch a database it cannot name
 */
import crypto from "node:crypto";
import process from "node:process";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const argv = process.argv.slice(2);
if (argv.includes("--help") || argv.includes("-h") || argv.length === 0) {
  console.log(`Create the first administrator of a DINORT ONE installation.

  --email <address>     required; the administrator's sign-in address
  --name  <text>        display name (defaults to the local part of the address)
  --org   <text>        also create an institution and make the admin its OWNER
  --slug  <text>        required with --org; lowercase, hyphens
  --type  <text>        organisation type (default "university")
  --force               allow a second administrator
  --dry-run             run every check, then roll back

There is no default password. One is generated with a CSPRNG and printed once.`);
  process.exit(argv.length === 0 ? 2 : 0);
}

const arg = (flag) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : undefined;
};
const has = (flag) => argv.includes(flag);

const email = (arg("--email") || "").trim().toLowerCase();
const dryRun = has("--dry-run");
const force = has("--force");
const orgName = arg("--org");
const orgSlug = arg("--slug");
const orgType = arg("--type") || "university";

const fail = (msg) => {
  console.error(`refused: ${msg}`);
  process.exit(1);
};

if (!email) fail("--email is required; there is no default administrator");
if (!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(email)) fail(`"${email}" is not an email address`);
if (!process.env.DATABASE_URL) fail("DATABASE_URL is not set");
if (orgName && !orgSlug) fail("--slug is required with --org");
if (orgSlug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(orgSlug)) fail(`slug "${orgSlug}" must be lowercase words separated by hyphens`);

const ALPHABET = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const generatePassword = (length = 20) => {
  const bytes = crypto.randomBytes(length * 2);
  let out = "";
  for (let i = 0; out.length < length; i++) {
    const b = bytes[i % bytes.length];
    if (b < 256 - (256 % ALPHABET.length)) out += ALPHABET[b % ALPHABET.length];
  }
  return out;
};

const db = new PrismaClient();

const run = async () => {
  const existingUser = await db.user.findUnique({ where: { email } });
  if (existingUser) fail(`a user with ${email} already exists`);

  const admins = await db.user.count({ where: { role: "ADMIN" } });
  if (admins > 0 && !force) {
    fail(`${admins} administrator(s) already exist; use --force only if you intend another`);
  }

  const password = generatePassword();
  const passwordHash = await bcrypt.hash(password, 12);

  let orgId = null;
  if (orgName) {
    const taken = await db.organization.findUnique({ where: { slug: orgSlug } });
    if (taken) fail(`organisation slug "${orgSlug}" already exists`);
  }

  const inner = async (tx) => {
    // One transaction may insert the first institution: the policy set in
    // prisma/migrations/20261204120000_bootstrap_admin reads this flag, and it dies
    // at COMMIT.
    await tx.$executeRaw`SELECT set_config('app.bootstrap', 'on', true)`;

    const user = await tx.user.create({
      data: {
        email,
        name: arg("--name") || email.split("@")[0],
        role: "ADMIN",
        passwordHash,
        emailVerified: new Date(),
      },
    });

    if (orgName) {
      const org = await tx.organization.create({
        data: { name: orgName, slug: orgSlug, type: orgType },
      });
      await tx.organizationMember.create({
        data: { organizationId: org.id, userId: user.id, role: "OWNER" },
      });
      orgId = org.id;
    }

    await tx.auditLog.create({
      data: {
        action: "admin.bootstrap",
        userId: user.id,
        entityType: "User",
        entityId: user.id,
        organizationId: orgId,
        metadata: {
          method: "scripts/create-admin.mjs",
          dryRun,
          organisationCreated: Boolean(orgId),
        },
      },
    });

    return user;
  };

  // A dry run must prove the writes are accepted, then leave nothing behind.
  if (dryRun) {
    try {
      await db.$transaction(async (tx) => {
        await inner(tx);
        throw new Error("__rollback__");
      });
    } catch (e) {
      if (e.message !== "__rollback__") throw e;
    }
    const stillThere = await db.user.findUnique({ where: { email } });
    if (stillThere) fail("dry run left a row behind — refusing");
    console.log("DRY RUN OK — all checks passed, transaction rolled back, nothing written");
    console.log("a password was generated and hashed but is not shown in a dry run");
    return;
  }

  const user = await db.$transaction(inner);

  console.log(`administrator created: ${user.email}  (id ${user.id})`);
  if (orgId) console.log(`institution created:  ${orgName} (slug ${orgSlug}), ${user.email} is OWNER`);
  console.log("");
  console.log("  temporary password — shown once, not stored in plaintext:");
  console.log(`  ${password}`);
  console.log("");
  console.log("  sign in, change this password, enable MFA, then discard it.");
  console.log("  nothing else in this installation has an administrator account.");
};

run()
  .catch((e) => {
    console.error("bootstrap failed:", e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
