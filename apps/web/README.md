# Web app

What customers use. Next.js.

| Folder | Holds |
|---|---|
| `src/app` | Addresses and page frames only. Keep these files short |
| `src/features` | One folder for each menu area: its screens and logic |
| `src/shared` | Layout, small helpers and parts used by several features |

A feature never imports from another feature. Shared parts move to `src/shared`, or to `packages/ui` when the phone or admin app needs them too.
