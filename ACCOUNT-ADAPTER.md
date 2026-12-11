# Account adapter contract

Pass `accountAdapter` to App for your chosen identity service. The adapter returns `mode: connected`, explicit capability flags, and an async `call(action, data)` function. `createHttpAccountAdapter('/api/account')` sends same-origin JSON POST requests to `/api/account/<action>` with cookies. The server must authenticate/authorize, validate input, check Origin/CSRF, rate limit and set HttpOnly cookies. Errors use `{error:{message}}` with a non-2xx status. Never return bearer tokens to this client.

| Action | Input | Result |
| --- | --- | --- |
| signIn | email, password | authenticated or two_factor_required + challenge_id |
| signUp | email, password, accept_terms, optional invite_code | authenticated or verification_required |
| forgot / resend | email | generic acknowledgement; never reveal account existence |
| reset | token, password | acknowledgement |
| verify | token | acknowledgement |
| challenge | challenge_id, code | authenticated |
| profile | none | name, email, two_factor_enabled, preferences |
| saveProfile | name, preferences.theme | updated profile |
| sessions | none | items array of id, client, current, last_seen_at |
| revokeSession | id | acknowledgement |
| signOut | none | acknowledgement + cleared session |
| mfaSetup | none | secret_uri; show once and never persist |
| mfaVerify | code | recovery_codes; show once and never persist |
| mfaDisable | code | acknowledgement |
| saveNotifications | security, product, digest | acknowledgement; optional capability |
| billingPortal | none | trusted HTTPS provider URL; optional capability |
| deleteAccount | confirmation | acknowledgement; optional capability requiring reauthentication |

The included dflow adapter maps these actions to its inspected v1 contract through the server bridge. Unsupported capabilities stay disabled. DemoAdapter is for demonstrations only and does not authenticate people. Do not use localStorage as proof of identity.
