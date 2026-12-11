# Uivaro Terrace

An original infrastructure dashboard with demo mode and a server-side dflow API adapter. One of four distinct Uivaro infrastructure interfaces: Nodus, Stratum, Beacon, and Terrace.

## Run

Node.js 24+ required.

```sh
npm install
npm run dev        # Vite UI and local API bridge
npm run dev:next   # Next.js edition
npm run build     # both editions
npm test          # API bridge contract and session tests
```

Demo mode is the default and does not contact dflow. The four templates share a reviewed API adapter but have different navigation, layout, typography and visual composition.

## Included flows

Projects and environment selection; architecture graph with zoom and resource inspection; application and database creation; shared variables and secret input; staged domains; revision-aware deploy review and discard; deployment history and status filters; runtime log search and refresh; command palette; viewer permissions; mobile navigation; reduced-motion support.

## Connect to dflow

See [INTEGRATION.md](INTEGRATION.md). Set `DFLOW_API_URL`, `UIVARO_SESSION_SECRET`, and `UIVARO_PUBLIC_ORIGIN` on the server, explicitly set `UIVARO_DEMO_ONLY=false` and `site.demoOnly=false` in your own installation, then use **Connect workspace**. Public previews keep the demo locks enabled. Password sign-in and authenticator/recovery-code challenges are supported. Cookies are encrypted, HttpOnly, same-site, host-only, and Secure over HTTPS. Credentials never enter frontend build variables or browser storage.

The adapter uses dflow API v1 contracts inspected at source revision `13d879a684189bd5270f7bf87cd1b5f701feef93`. This is an original client implementation; no private control-plane implementation or credentials are included. Connected behavior is verified against contract fixtures, not a real production account.

## Vercel

Deploy the **repository root**. The included `vercel.json` builds the Vite edition and installs the API function. Add `terrace.manikanta.net` as the demo domain if using this collection's naming scheme. Keep server variables unset for a public demo; configure them only on the dashboard intended to connect to your backend.

For Next.js, use `apps/nextjs` as the project root and include source files outside that root. Connected mode needs a server deployment; it cannot run from a static Next.js export.

## Integration scope

This is a frontend and API bridge, not a deployment control plane. dflow remains responsible for authorization, provisioning, secret storage, DNS observations, deployment execution and billing. This edition does not implement OAuth signup, billing, backups/restores, an interactive shell, or direct operator APIs. Runtime logs use bounded polling, not an SSE tunnel. API errors do not fall back to fictional data.

## License

MIT. Demo names, application data and operational history are illustrative. No affiliation with Railway, Dokploy, or their respective owners is implied.

## Complete-page edition (v0.2.0)

See [production setup](PRODUCTION.md), [account adapter contract](ACCOUNT-ADAPTER.md), and [route manifest](template.manifest.json). The UI now includes clean routes, complete account/auth/policy/help pages, page metadata, social previews and agent discovery documents. Public deployments remain in demo mode.
