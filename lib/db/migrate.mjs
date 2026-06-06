#!/usr/bin/env node
// One-shot schema applier. Reads lib/db/schema.sql and runs it against
// DATABASE_URL via the Neon serverless driver. Idempotent (every statement
// is CREATE ... IF NOT EXISTS), so safe to re-run on every checkout.
//
// Usage:
//   node --env-file=.env.local lib/db/migrate.mjs

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { neon } from "@neondatabase/serverless";

const here = dirname(fileURLToPath(import.meta.url));
const schemaPath = join(here, "schema.sql");

const url = process.env.DATABASE_URL;
if (!url) {
  console.error(
    "DATABASE_URL is not set. Run `vercel env pull .env.local` first, then\n" +
      "`node --env-file=.env.local lib/db/migrate.mjs`.",
  );
  process.exit(1);
}

const sql = neon(url);
const raw = readFileSync(schemaPath, "utf8");

// Strip line comments and split on ';' at statement boundaries. The schema
// uses no PL/pgSQL bodies, so a naive split is safe here.
const statements = raw
  .replace(/^\s*--.*$/gm, "")
  .split(/;\s*$/m)
  .map((s) => s.trim())
  .filter(Boolean);

console.log(`Applying ${statements.length} statements from schema.sql...`);
for (const stmt of statements) {
  const preview = stmt.replace(/\s+/g, " ").slice(0, 80);
  try {
    await sql.query(stmt);
    console.log(`  ✓ ${preview}`);
  } catch (err) {
    console.error(`  ✗ ${preview}`);
    console.error("    ", err.message);
    process.exit(1);
  }
}
console.log("Schema applied.");
