# Production template setup

## Included

This release includes the original Terrace interface plus auth, profile, security, sessions, notifications, billing, data controls, privacy/terms/cookies/acceptable-use, help, docs, status and not-found views. All have clean URLs. Next.js renders the routes with per-page metadata. Vite generates HTML for every route at build time. Both editions include canonical links, Open Graph/Twitter metadata, social PNGs, icons, a manifest, sitemap, robots.txt, llms.txt, a route catalog and security.txt.

## Configure your product

Edit `packages/ui/src/site.config.json`: name, tagline, description, canonical HTTPS URL, repository and support links. Keep `demoOnly: true` for public previews. Replace the bundled social PNG and icons when rebranding; assets are under each app's public directory. Build regenerates discovery files from site.config.json and the route catalog. Review policy text for your real operator and data practices before accepting customers; the included notices describe this public demonstration.

Run `npm ci`, `npm run build`, then deploy. Vite output is `apps/react-vite/dist`; Next.js output follows its framework configuration. The root `vercel.json` builds Vite and adds security headers and the API function. Existing Vercel projects rooted at apps/react-vite use that directory's vercel.json.

## Accounts and live services

Public demos are deliberately fictional. They do not send email, charge cards, store passwords or provision services. Local demo profile/preferences can be reset from Account → Your data.

The included dflow AccountAdapter supports registration, email verification/resend, password recovery/reset, password/2FA sign-in, profile updates, session listing/revocation, and authenticator setup/confirmation/disable. Configure DFLOW_API_URL, UIVARO_SESSION_SECRET and UIVARO_PUBLIC_ORIGIN on the server; set UIVARO_DEMO_ONLY=false and site.demoOnly=false only on your own connected installation. The server refuses every backend operation in public demo mode even if credentials are present.

Provider capabilities explicitly control billing, notifications and account deletion. The dflow contract inspected here does not provide complete billing, notification preferences or account deletion through this adapter, so those connected actions are disabled. Implement them on your provider, including reauthentication and authorization, before enabling those capabilities. The data export is a visible-profile export, not an entire-workspace export.

See `packages/ui/src/account-adapter.ts` for the interface and `ACCOUNT-ADAPTER.md` for the HTTP contract. Never expose bearer or refresh tokens to the browser. Production account operations require server authentication, authorization, origin/CSRF checks, rate limiting, secure mail delivery and operational ownership.

## Security and privacy

The Vercel headers set nosniff, referrer and permissions policies and a baseline CSP. The CSP allows inline scripts/styles for framework bootstrapping; a nonce-based strict policy is an operator-specific server change. Frames are limited to self and the Uivaro showcase. Test any additional provider origins explicitly. The template makes no certification or compliance claims.

Auth, account and private operational pages are noindex; robots.txt is discovery guidance, not access control. Do not put private data into static HTML. Public security disclosure points to the repository’s security channel; enable GitHub private vulnerability reporting for your fork if needed.
