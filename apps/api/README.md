# API

Sign-in, permissions and approvals. NestJS.

| Folder | Holds |
|---|---|
| `src/modules` | One folder for each business area: controller, service, tests |
| `src/platform` | Things every module needs: settings, database, requests, AI |

Every route needs sign-in unless it is marked public.
