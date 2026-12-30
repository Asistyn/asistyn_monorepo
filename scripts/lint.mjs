// Checks who may use whom. First it proves the rule is awake, because the Nx rule skips itself when its project map is missing.
import { createProjectGraphAsync } from "@nx/devkit";
import { ESLint } from "eslint";

process.env.NX_DAEMON = "false";
await createProjectGraphAsync({ exitOnError: true });

const RULE = "@nx/enforce-module-boundaries";
const eslint = new ESLint();
const [proof] = await eslint.lintText('import { Database } from "@asistyn/db";\nexport const x = Database;\n', { filePath: "apps/web/src/shared/lib/utils.ts" });
if (!proof?.messages.some(m => m.ruleId === RULE)) {
  console.error("The lint rule did not catch a screen that opens the database. Lint is not protecting us. Fix this first.");
  process.exit(1);
}

const results = await eslint.lintFiles(["."]);
const text = await (await eslint.loadFormatter("stylish")).format(results);
if (text) console.error(text);
if (results.some(r => r.errorCount || r.warningCount)) process.exit(1);
console.log("Lint OK. Screens cannot reach the database, AI companies or customers' tools.");
