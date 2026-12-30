// Starts the whole app on this computer with its own private database. No Docker needed.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import EmbeddedPostgres from "embedded-postgres";
import { migrate } from "../packages/db/migrate.mjs";

const root = fileURLToPath(new URL("..", import.meta.url)), local = join(root, ".local"), secretFile = join(local, "passwords.json");
const DB_PORT = 54329, API_PORT = 4000, WEB_PORT = 3000;
if (existsSync(join(root, ".env"))) process.loadEnvFile(join(root, ".env"));
mkdirSync(local, { recursive: true });
if (!existsSync(secretFile)) writeFileSync(secretFile, JSON.stringify({ owner: randomBytes(18).toString("hex"), app: randomBytes(18).toString("hex") }), { mode: 0o600 });
const secret = JSON.parse(readFileSync(secretFile, "utf8"));

const db = new EmbeddedPostgres({ databaseDir: join(local, "db"), user: "postgres", password: secret.owner, port: DB_PORT, persistent: true, onLog: () => {}, onError: e => e && console.error(String(e)) });
if (!existsSync(join(local, "db", "PG_VERSION"))) await db.initialise();
await db.start();
const children = [];
let stopping = false;
async function stop(code = 0) { if (stopping) return; stopping = true; children.forEach(c => c.kill()); await db.stop().catch(() => {}); process.exit(code); }
process.on("SIGINT", () => stop()); process.on("SIGTERM", () => stop());
try {
  const url = `postgres://postgres:${secret.owner}@127.0.0.1:${DB_PORT}/asistyn`;
  await db.createDatabase("asistyn").catch(e => { if (!/already exists/.test(String(e))) throw e; });
  await migrate(url, secret.app);
  const start = (args, cwd, env) => { const c = spawn(process.execPath, args, { cwd, stdio: "inherit", env: { ...process.env, ...env } }); c.on("exit", code => { if (!stopping) { console.error("A part of the app stopped."); stop(code || 1); } }); children.push(c); };
  start([join(root, "apps/api/dist/main.js")], root, { DATABASE_URL: `postgres://app_user:${secret.app}@127.0.0.1:${DB_PORT}/asistyn`, WEB_ORIGIN: `http://localhost:${WEB_PORT}`, API_PORT: String(API_PORT) });
  const web = join(root, "apps/web");
  start([createRequire(join(web, "package.json")).resolve("next/dist/bin/next"), "dev", "-p", String(WEB_PORT)], web, { API_URL: `http://localhost:${API_PORT}`, NEXT_TELEMETRY_DISABLED: "1" });
  console.log(`\nOpen http://localhost:${WEB_PORT} in your browser. Press Control+C here to stop.\n`);
} catch (error) { console.error(error); await stop(1); }
