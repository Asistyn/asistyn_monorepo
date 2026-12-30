// Checks the AGENTS.md rules that can be seen in the code. Database rules are checked in apps/api/test.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SKIP = new Set(["node_modules", "dist", ".next", ".git", ".local", ".nx", "_to_delete", "worktrees"]);
const SECRET = /(sk-ant-[\w-]{20}|sk-(?:proj-)?[A-Za-z0-9]{32}|AIza[\w-]{35}|GOCSPX-[\w-]{20}|gh[pousr]_[A-Za-z0-9]{30}|xox[abprs]-[\w-]{20}|AKIA[A-Z0-9]{16}|sk_live_\w{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;
const AI = /(from\s+|import\s*\(?\s*|require\(\s*)["'](openai|@anthropic-ai\/|@google\/gen|@google\/generative|ai["']|@ai-sdk\/|langchain|@langchain\/)|api\.(openai|anthropic)\.com|generativelanguage\.googleapis\.com/;
const PG = /(from\s+|import\s*\(?\s*|require\(\s*)["'](pg|postgres|@supabase\/)/;

export function check(root) {
  const bad = [];
  const walk = dir => readdirSync(dir).forEach(name => {
    if (SKIP.has(name)) return;
    const path = join(dir, name), file = relative(root, path).split(sep).join("/");
    if (statSync(path).isDirectory()) return walk(path);
    if (/^\.env(\.|$)/.test(name) && name !== ".env.example") return;
    if (!/\.(tsx?|mjs|cjs|jsx?|json|css|sql|md|ya?ml|command|example)$/.test(name) || name === "pnpm-lock.yaml") return;
    const text = readFileSync(path, "utf8"), code = /\.(tsx?|mjs|cjs|jsx?)$/.test(name) && !/(^|\/)(test|scripts)\//.test(file);
    if (SECRET.test(text)) bad.push(`${file}: looks like a real key or password (rule 8)`);
    if (code && AI.test(text) && !file.startsWith("packages/ai/")) bad.push(`${file}: AI models may be called only from packages/ai (rule 7)`);
    if (code && PG.test(text) && !file.startsWith("packages/db/")) bad.push(`${file}: the database may be opened only in packages/db (rule 2)`);
  });
  walk(root);
  const rules = readFileSync(join(root, "AGENTS.md"));
  if (rules.length > 24_000) bad.push("AGENTS.md: too long; tools may cut it off. Move detail into docs/");
  if (!/^@AGENTS\.md$/m.test(readFileSync(join(root, "CLAUDE.md"), "utf8"))) bad.push("CLAUDE.md: must load AGENTS.md with a line that says @AGENTS.md");
  try {
    const tracked = execFileSync("git", ["ls-files", "--", "."], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n");
    for (const f of tracked) if (/(^|\/)\.env(\.|$)/.test(f) && !f.endsWith(".env.example")) bad.push(`${f}: must not be committed (rule 8)`);
  } catch { /* not a git repository yet */ }
  return bad;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const bad = check(fileURLToPath(new URL("..", import.meta.url)));
  if (bad.length) { console.error("Project rules broken:\n" + bad.map(b => `- ${b}`).join("\n")); process.exit(1); }
  console.log("Project rules OK.");
}
