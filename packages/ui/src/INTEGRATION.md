# dflow API integration

## Server configuration

Public demonstrations are locked by default at both the UI and server. On your own connected installation, set `demoOnly: false` in `packages/ui/src/site.config.json` and `UIVARO_DEMO_ONLY=false` on the server. Keep both locks enabled on public previews.

Copy `.env.example` to `.env` locally. Set `DFLOW_API_URL` to your own backend (local default `http://127.0.0.1:8080`), set `UIVARO_SESSION_SECRET` to at least 32 random characters, and set `UIVARO_PUBLIC_ORIGIN` to the exact browser origin for production. Use HTTPS outside localhost. Never put credentials in `VITE_*` or `NEXT_PUBLIC_*` variables. No lab or production host is preconfigured.

`npm run dev` starts a bridge on 127.0.0.1:8788 and Vite on its usual port. Next.js serves the same bridge through App Router handlers. Vercel uses the Node function under `api/`. In demo mode the UI makes no backend requests until Connect workspace is opened.

## Existing applications

Copy `packages/ui/src` to your UI folder, install `motion@15.0.2`, and mount its default App component. The template uses hash navigation; replace `useRoute` to integrate with your application router. Do not mount two templates in one route. CSS is prefixed with `in-` and scoped theme tokens, with shared `uv-` dialog utilities.

The UI alone runs in demo mode. For connected mode, wire `/api/*` to `bridge.mjs` on the server. Next.js can export `bridge` as GET, POST, PUT and DELETE from `app/api/[...path]/route.ts`; Vercel Node functions can re-export `vercel-handler.mjs`. Adjust relative imports to the installed location. Never import either server module into a client component.

## Contract map

| UI | dflow API |
| --- | --- |
| Identity and workspaces | GET /v1/whoami, /v1/workspaces |
| Workspace switch | POST /v1/auth/workspace using server-held refresh token |
| Project overview | GET /v1/workspaces/{workspace_id}/overview |
| Create project | POST /v1/workspaces/{workspace_id}/projects |
| Architecture | GET /v1/environments/{env_id}/canvas |
| Draft and deploy | GET/DELETE /v1/environments/{env_id}/changes; POST changes/deploy with revision |
| New application | POST /v1/environments/{env_id}/applications |
| New database | POST /v1/environments/{env_id}/services |
| Shared variables | GET variables; PUT /v1/environments/{env_id}/variables/{key} |
| Domain | PUT /v1/applications/{app_id}/route |
| History | GET /v1/environments/{env_id}/deployments |
| Runtime logs | GET /v1/applications/{app_id}/logs?tail=200 |
| Workspace alerts | GET /v1/workspaces/{workspace_id}/alerts |

Environment mutations are staged. Deploy submits the observed revision; 409 conflicts surface to the user and require a fresh review. Discard affects the whole shared draft and requires confirmation. Viewer controls remain visible but disabled; backend permissions are authoritative. The `stage` role and `stage_only` credentials can edit variables and drafts but cannot create projects, applications or databases, change routes, or deploy. Secrets are never fetched or revealed. Only the included allowlisted operations can pass through the bridge, and trust-skip is blocked.

## Sessions and deployment boundaries

Passwords pass only to the configured API during sign-in; tokens are held in an encrypted HttpOnly cookie with a seven-day maximum browser lifetime. The upstream decides actual session validity. A 401 on an API read/write triggers one shared browser refresh request and one retry. Sign-out revokes the refresh family when reachable and clears the local cookie. Cookies are host-only; sibling demo domains do not share them.

Origin checks apply to every mutation, including sign-in. Production origins must be exact. Keep the session encryption secret stable across replicas and separate per installation. Changing it signs users out. Do not expose this bridge as an unrestricted proxy.

See PRODUCTION.md for clean routes, account pages, metadata and the additional account adapter endpoints.

This release uses fixture-based contract tests. Test with a dedicated local/staging account before connecting a production workspace. Do not point a local development process at a shared lab backend by default.
