import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { pool } from "@workspace/db";

interface JournalEntry {
  idx: number;
  when: number;
  tag: string;
}

const migrationsDir = fileURLToPath(new URL("../../lib/db/drizzle/", import.meta.url));

function readBaselineMigration() {
  const journal = JSON.parse(
    readFileSync(`${migrationsDir}meta/_journal.json`, "utf8"),
  ) as { entries: JournalEntry[] };
  const baseline = journal.entries.find((entry) => entry.idx === 0);
  if (!baseline) {
    throw new Error("No idx 0 entry in lib/db/drizzle/meta/_journal.json");
  }
  const sql = readFileSync(`${migrationsDir}${baseline.tag}.sql`, "utf8");
  return {
    tag: baseline.tag,
    when: baseline.when,
    hash: createHash("sha256").update(sql).digest("hex"),
  };
}

async function markBaseline() {
  const baseline = readBaselineMigration();
  const host = new URL(process.env.DATABASE_URL ?? "").host;

  const { rows: schemaProbe } = await pool.query<{ relation: string | null }>(
    "SELECT to_regclass('public.admin_users') AS relation",
  );
  if (schemaProbe[0]?.relation === null) {
    console.error(`❌ DB at ${host} is empty; run \`pnpm db:migrate\` instead.`);
    process.exitCode = 1;
    return;
  }

  await pool.query("CREATE SCHEMA IF NOT EXISTS drizzle");
  await pool.query(
    "CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)",
  );

  const { rows: applied } = await pool.query(
    "SELECT 1 FROM drizzle.__drizzle_migrations LIMIT 1",
  );
  if (applied.length > 0) {
    console.log(`✅ DB at ${host} is already baselined.`);
    return;
  }

  await pool.query(
    "INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES ($1, $2)",
    [baseline.hash, baseline.when],
  );
  console.log(`✅ DB at ${host}: baseline marked (${baseline.tag}).`);
}

markBaseline()
  .catch((err) => {
    console.error("❌ Failed:", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
