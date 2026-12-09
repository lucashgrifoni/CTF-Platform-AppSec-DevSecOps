# Users control their own sessions, and only theirs

## Root cause

`revoke()` deleted any session ID it was given (an insecure direct object reference), a password change left every existing session alive, and sessions never aged out. Returning stored objects also let callers alter session data.

## Fix and rationale

The reference checks that the session belongs to the caller before revoking, ends all other sessions after a password change (keeping the one that made the change), caps session age at 30 days and returns copies. These follow the OWASP Session Management Cheat Sheet. Admin-initiated resets and MFA changes should also end sessions.

## Regression checks

The lab tries revoking another user's session, keeping a stolen session after a password change, an old session and modifying the listed data (all blocked), then a user signing out their own device and a password change that leaves other users alone.
