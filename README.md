# Asistyn

An AI team for any US business. The owner answers an interview, the app sets up agents, and they do the daily work with a person in control.

## Documents

| File | What it holds |
|---|---|
| `AGENTS.md` | Rules for every coding tool |
| `docs/PRODUCT_PLAN.md` | What we build and what we decided |
| `docs/TEAMS_AND_SKILLS.md` | Every team, agent, skill and connection |
| `docs/ARCHITECTURE.md` | How it is built |
| `docs/GUARDRAILS.md` | What agents may and may not do |
| `docs/DESIGN.md` | How every screen looks and behaves |
| `docs/decisions` | Big technical choices |
| `docs/BRAND.md` | Name, logo and logo colors |
| `docs/BUILD_TASKS.md` | What to build, in order, and the prompts to use |
| `docs/PROGRESS.md` | What works now and what is next |

Plans change in the Claude planning project first. Then these copies are updated.

## Folders

```text
apps/       web, api, worker, admin, mobile
packages/   contracts, core, ui, db, ai, connections, skills, observability, config
infra/      hosting setup
tests/      tests across several parts
docs/       plan, rules, design, decisions, runbooks
scripts/    checks, tests, local start
```

`AGENTS.md` says what each one holds and what it may use.

## Commands
Once per computer: Node.js 22.12 or newer, then `npm install -g pnpm@10.28.0`.
Easiest: `pnpm install && pnpm build`, then `pnpm start:local` (own database, no Docker). On a Mac you can double-click `start.command`.
With your own database: copy `.env.example` to `.env`, `docker compose up -d`, `pnpm db:migrate`, then `pnpm dev:api` and `pnpm dev:web`.
Checks: `pnpm lint`, `pnpm build` and `pnpm test` (starts its own temporary database).

## How we work

Codex builds one task at a time. Claude plans and reviews. Vansh decides what is merged. The prompts are at the end of `docs/BUILD_TASKS.md`.

Never let two people or tools edit the same folder at once. Put keys in `.env` yourself and never paste them into a chat.
