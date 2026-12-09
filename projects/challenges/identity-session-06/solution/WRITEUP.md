# MFA that cannot be skipped

## Root cause

The flow trusted a client flag to skip MFA, let un-enrolled admins in with a password, kept recovery codes valid after use and allowed unlimited guesses. Each path turned a stolen password back into account takeover.

## Fix and rationale

The reference skips MFA only for a server-issued trusted device bound to the same user and unexpired (never for admins), blocks admins without MFA, removes a recovery code when it is used and caps attempts per login at five. A real system also stores trusted device tokens hashed, rate-limits by account across logins, and alerts the user when a recovery code is used.

## Regression checks

The lab tries the client flag, another user's device, an expired device, an admin without MFA, reusing a recovery code and brute force (all refused), then a correct TOTP and a valid trusted device.
