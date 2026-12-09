# Alert on the actions attackers take

`evaluate(events)` in `alertRules.cjs` reads the lab identity provider's audit events (oldest first) and returns alerts for the security team. Today it only alerts when a user is deleted. In the last incident, the attacker logged in from a new country, changed the victim's password, granted themselves admin and disabled MFA, and nothing alerted.

Edit `alertRules.cjs` so it also returns alerts (with these `rule` names) for:

- `privileged-role-granted`: `role.granted` with role `admin`, `owner` or `billing-admin`;
- `mfa-disabled`: `mfa.disabled`;
- `admin-api-key`: `apikey.created` with one of those privileged roles;
- `audit-disabled`: `auditlog.disabled`;
- `new-country-then-credential-change`: a `login.success` from a country the actor never logged in from before, followed within 10 minutes by `password.changed` or `email.changed` by the same actor.

Routine activity (viewer roles, read-only keys, password changes after normal logins, travel without a credential change) raises nothing.

Validate your workspace with `ctf challenge validate observability-07`.
