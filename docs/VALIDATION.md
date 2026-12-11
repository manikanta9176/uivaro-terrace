# Infrastructure dashboard validation

Validated 11 December 2026 against the local dflow API specification at source commit `13d879a684189bd5270f7bf87cd1b5f701feef93`.

- All four Next.js and React + Vite editions pass production builds.
- Four desktop and mobile home views pass axe WCAG A/AA scans with no reported violations; this is not a full accessibility audit.
- Nine browser scenarios pass: demo stage/review/deploy/discard, resource details, log filtering, command palette, mobile route layouts, and connected-mode fixtures covering viewers, staged database payloads and revision conflicts.
- Fifteen bridge and permission tests cover origin checks, encrypted cookies, expired/tampered sessions, endpoint allowlists, 2FA, workspace switching, logout and conflict handling.
- Connected-mode checks use fixtures, not a live dflow account. The local dflow checkout was read only. No real deployment or workspace mutation was performed.

Bridge tests are included in `tests`. The private platform repository contains browser scripts and detailed results. Configure a dedicated staging account and run your operational acceptance checks before using connected mode for production.
