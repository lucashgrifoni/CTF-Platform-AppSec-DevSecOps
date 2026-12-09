# SSO claims map to the right account and role

The lab console signs users in with OIDC. `mapClaims(claims)` in `ssoMapping.cjs` receives the ID token claims (the signature is already verified) and returns the local account and roles. A review found that:

- any email ending in `lab.test` is accepted, including `evillab.test`, and unverified emails;
- the issuer and audience are never checked;
- any group containing the word `admin` grants admin;
- accounts are keyed by email, so a renamed or recycled email lands in someone else's account.

Edit `ssoMapping.cjs` so that:

- `iss` is exactly `https://login.lab.test` and `aud` contains `lab-console`;
- `email_verified` is `true` and the email is at the `lab.test` domain exactly;
- the account ID is the issuer plus `sub` (for example `https://login.lab.test|00u8f3k2`);
- roles are `employee`, plus `admin` only for the exact group `lab-console-admins` (and `support` for `lab-console-support`).

Validate your workspace with `ctf challenge validate identity-session-12`.
