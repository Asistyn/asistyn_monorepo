import nx from "@nx/eslint-plugin";
import tseslint from "typescript-eslint";

// Who may use whom. A screen can never reach the database, an AI company or a customer's tools.
const allow = (sourceTag, ...onlyDependOnLibsWithTags) => ({ sourceTag, onlyDependOnLibsWithTags });

export default [
  { ignores: ["**/dist", "**/.next", "**/node_modules", "**/next-env.d.ts", ".nx", ".local", ".claude/worktrees"] },
  {
    files: ["**/*.{ts,tsx,mjs}"],
    languageOptions: { parser: tseslint.parser },
    plugins: { "@nx": nx },
    rules: {
      "@nx/enforce-module-boundaries": ["error", {
        // Our code imports built packages by name, so "allow" only covers the checks' own config files.
        allow: [],
        enforceBuildableLibDependency: false,
        depConstraints: [
          allow("type:client", "type:contracts", "type:core", "type:ui", "type:config"),
          allow("type:server", "type:contracts", "type:core", "type:db", "type:ai", "type:skills", "type:connections", "type:observability", "type:config"),
          allow("type:contracts", "type:core", "type:config"),
          allow("type:core", "type:config"),
          allow("type:ui", "type:config"),
          allow("type:db", "type:observability", "type:config"),
          allow("type:ai", "type:core", "type:observability", "type:config"),
          allow("type:skills", "type:core", "type:config"),
          allow("type:connections", "type:core", "type:contracts", "type:observability", "type:config"),
          allow("type:observability", "type:config"),
        ],
      }],
    },
  },
];
