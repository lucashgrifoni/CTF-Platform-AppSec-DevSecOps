# Every admin action leaves a trace

The lab console's admin actions live in `admin.cjs`: change a user's role, reset a user's MFA, and export the user list. An incident review could not tell who promoted an account to `admin` last week, nor whether anyone had tried and failed before.

Edit `admin.cjs` so every call to `changeRole`, `resetMfa` and `exportUsers`, allowed or denied, calls `audit(record)` once with at least:

- `action` (`change-role`, `reset-mfa` or `export-users`), `actorId`, `targetId` (or `null` for the export) and `outcome` (`success` or `denied`);
- `at`, taken from `clock()`;
- for role changes, the new `role`; for exports, the `count` of rows returned.

The actions themselves keep working as before, and non-admins stay denied.

Validate your workspace with `ctf challenge validate observability-02`.
