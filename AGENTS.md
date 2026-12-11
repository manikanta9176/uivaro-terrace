# Working on this template

Read README.md, PRODUCTION.md and template.manifest.json first. The editable UI is in packages/ui/src. App.tsx owns clean path navigation, Template.tsx is the original product interface, ProductionPages.tsx contains account/auth/help/policy pages, and site.config.json is the public identity configuration. Both apps use the same source.

Preserve each template’s visual identity, keyboard focus, responsive layouts and reduced-motion behavior. Keep all new routes in routes.ts and route-catalog.json. Both Next.js and Vite must build. Vite prerenders every listed route for metadata and HTML discovery; do not replace that with an empty client-only index.

Never put secrets in site.config.json, VITE_* or NEXT_PUBLIC_* variables. Public demos must stay demo-only. Do not fake successful provider actions. Check AccountAdapter capabilities and surface errors. An account’s permissions are enforced by its backend, never by UI visibility alone. Do not edit published tags; release a new version and update the checksum-pinned catalog.

Validation: npm test where provided; npm run build builds both editions. Browser checks live in the private platform repository. Use synthetic data and a dedicated local backend for connected tests. Do not point tests at a shared production or lab API.

Read COMPONENTS.md before extending the UI. Add typed, independently usable components under components/ui and domain-specific compositions under components/sections. Keep the /components examples current.
