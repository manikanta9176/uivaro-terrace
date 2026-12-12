# Working with components

Open /components to try the field, select, switch, disclosure, dialog and notification states. Components in packages/ui/src/components/ui take typed props. Native controls accept their standard element properties. Start a custom form with Field, Select and Button. Use the named imports or the existing shared.tsx exports for the original controls.

In standalone projects these files live in src/ui. Domain sections live in components/sections where applicable. Update site.config.json to change identity. Edit styles.css for business views, production.css for account flows and reference.css for the component reference. Keep labels, keyboard focus, disabled and reduced motion states when changing the styles.

## Interaction patterns

Open the Navigation, Data display, Inputs and Feedback tabs at /components. The searchable command menu opens actual project routes. The table supports sorting and pagination. The side sheet and bottom drawer restore focus when dismissed. Choice accepts option children, value or defaultValue, and onValueChange. Set name to include its value in FormData. Adjust the --ux tokens in components/ui/kit.css to theme the kit.
