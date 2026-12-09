# An authentication trail investigators can use

During a password-spraying incident, the lab identity service's audit trail (`authAudit.cjs`) had no failed logins at all, no lockouts and no MFA changes, and the two events it did write carried no time or IP. One of them also dumped the whole user object, including the password hash.

Edit `authAudit.cjs` so every function emits one event with:

- `type` (`auth.login`, `auth.lockout`, `auth.password_reset`, `auth.mfa_changed`) and `outcome` (`success` or `failure`);
- `at`, `ip`, `userAgent` and `requestId` from `ctx`;
- `userId` for known users, or `attemptedUsername` and `reason` for failed logins;
- `change` for MFA changes.

No event may contain the attempted password, the password hash or the MFA secret.

Validate your workspace with `ctf challenge validate identity-session-10`.
