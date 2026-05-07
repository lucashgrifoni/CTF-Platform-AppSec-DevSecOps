# sso-role-claim-default-admin-lab-v1

Example of **misconfig in claims mapping**: if the IdP **not** sends `roles` / `groups` (or sends lista vazia), the application assume **`admin`** by default. This is the oposto of *fail closed* and allows **privilege escalation** when the mapping IdP failure or is incomplete.

## Usage

- Supporting reading for challenge [`identity-session-12`](../../challenges/identity-session-12/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakSsoRoleMap.js` — intentionally weak pattern for lab discussion.
