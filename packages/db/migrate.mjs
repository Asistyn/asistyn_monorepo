// Applies each file in ./migrations once, in order. Uses the owner role, never the app role.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import pg from "pg";

const dir = fileURLToPath(new URL("./migrations", import.meta.url));
export async function migrate(url, appPassword) {
  if (!url || !appPassword) throw new Error("Set MIGRATION_DATABASE_URL and APP_USER_PASSWORD.");
  const db = new pg.Client({ connectionString: url });
  await db.connect();
  const applied = [];
  try {
    await db.query("SELECT pg_advisory_lock(727001)");
    const exists = (await db.query("SELECT 1 FROM pg_roles WHERE rolname='app_user'")).rowCount;
    const { rows: [q] } = await db.query("SELECT quote_literal($1::text) AS pw", [appPassword]);
    await db.query(`${exists ? "ALTER" : "CREATE"} ROLE app_user LOGIN PASSWORD ${q.pw}`);
    await db.query("CREATE TABLE IF NOT EXISTS public.schema_migrations (name text PRIMARY KEY, checksum text NOT NULL, at timestamptz NOT NULL DEFAULT now())");
    for (const name of readdirSync(dir).filter(f => f.endsWith(".sql")).sort()) {
      const sql = readFileSync(join(dir, name), "utf8"), checksum = createHash("sha256").update(sql).digest("hex");
      const done = (await db.query("SELECT checksum FROM public.schema_migrations WHERE name=$1", [name])).rows[0];
      if (done) { if (done.checksum !== checksum) throw new Error(`${name} changed after it was applied. Add a new migration instead.`); continue; }
      await db.query("BEGIN");
      try { await db.query(sql); await db.query("INSERT INTO public.schema_migrations(name,checksum) VALUES($1,$2)", [name, checksum]); await db.query("COMMIT"); applied.push(name); }
      catch (error) { await db.query("ROLLBACK"); throw error; }
    }
  } finally { await db.end(); }
  return applied;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (existsSync(".env")) process.loadEnvFile(".env");
  const done = await migrate(process.env.MIGRATION_DATABASE_URL, process.env.APP_USER_PASSWORD);
  console.log(done.length ? `Applied: ${done.join(", ")}` : "Database is up to date.");
}
