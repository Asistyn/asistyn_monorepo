// Fails if Lucide icons enter our code or our package files.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const bad = [];
const walk = dir => readdirSync(dir).forEach(name => {
  if (["node_modules", "dist", ".next", ".git", ".nx"].includes(name)) return;
  const path = join(dir, name);
  if (statSync(path).isDirectory()) return walk(path);
  if (/\.(tsx?|mjs|json|css)$/.test(name) && !path.endsWith("check-icons.mjs") && /lucide/i.test(readFileSync(path, "utf8"))) bad.push(path);
});
walk(process.cwd());
if (bad.length) { console.error("Lucide found in:\n" + bad.join("\n")); process.exit(1); }
console.log("No Lucide icons found.");
