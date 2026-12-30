// Runs every check and test. Starts a temporary database unless TEST_ADMIN_DATABASE_URL is set.
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

const env = { ...process.env };
const run = (...args) => { const r = spawnSync("pnpm", args, { stdio: "inherit", env, shell: process.platform === "win32" }); if (r.status !== 0) throw new Error(`pnpm ${args.join(" ")} failed`); };
let db, dir;
try {
  run("check");
  run("lint"); run("exec", "nx", "run", "@asistyn/api:build"); run("--filter", "@asistyn/core", "test");
  if (!env.TEST_ADMIN_DATABASE_URL) {
    const { default: EmbeddedPostgres } = await import("embedded-postgres");
    const port = await new Promise((ok, no) => { const s = createServer().once("error", no).listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => ok(p)); }); });
    dir = mkdtempSync(join(tmpdir(), "asistyn-test-"));
    if (process.getuid?.() === 0) chmodSync(dir, 0o777); // PostgreSQL refuses to run as root and switches user
    db = new EmbeddedPostgres({ databaseDir: join(dir, "db"), user: "postgres", password: "test", port, persistent: false, onLog() {}, onError() {} });
    await db.initialise(); await db.start();
    env.TEST_ADMIN_DATABASE_URL = `postgres://postgres:test@127.0.0.1:${port}/postgres`;
  }
  run("--filter", "@asistyn/api", "test");
} catch (error) { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; }
finally { await db?.stop().catch(() => {}); if (dir) rmSync(dir, { recursive: true, force: true }); }
