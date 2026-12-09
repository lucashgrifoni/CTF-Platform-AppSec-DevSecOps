# An authentication trail investigators can use

## Root cause

Failures, lockouts and MFA changes were not recorded, so password spraying and account takeover left no trace. The events that existed had no time, source or correlation ID, and one serialized the user object with its password hash.

## Fix and rationale

The reference emits every authentication event in one shape: type, outcome, time, IP, user agent, request ID, and either the user ID or the attempted username with a reason. The attempted password is never written, and only identifiers leave the service. This covers OWASP ASVS V7 logging requirements for authentication and gives detection rules (many failures from one IP, many users from one IP) the fields they need.

## Regression checks

The lab checks failed logins (with context and without the password), lockouts, MFA changes, password resets and successful logins, and that no hash or MFA secret appears.
