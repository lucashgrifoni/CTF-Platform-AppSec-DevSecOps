# sso-role-claim-default-admin-lab-v1

Example of a **claims mapping misconfig**: if the IdP does **not** send `roles` / `groups` (or sends an empty list), the application assumes **`admin`** by default. This is the opposite of *fail closed* and allows **privilege escalation** when the IdP mapping fails or is incomplete.

## Usage

- Supporting reading for challenge [`identity-session-12`](../../challenges/identity-session-12/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakSsoRoleMap.js` — intentionally weak pattern for lab discussion.
