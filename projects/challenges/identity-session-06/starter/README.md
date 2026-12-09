# MFA that cannot be skipped

The lab console signs in with a password (`step1`) and then a TOTP code or a recovery code (`step2`) in `mfaLogin.cjs`. Account takeovers continued after MFA was rolled out. The review found that:

- sending `rememberDevice: true` with the password skips MFA;
- admins who never enrolled sign in with a password only;
- recovery codes work forever, and codes can be guessed without limit.

Edit `mfaLogin.cjs` so that:

- MFA is skipped only for a non-admin user presenting a `deviceToken` found in `trustedDevices`, issued to that same user and not expired (`request.now`);
- an admin without MFA enrolled cannot complete sign-in;
- a recovery code works once;
- after 5 failed attempts in a login, `step2` refuses everything, including the right code.

The codes in the lab are fictional.

Validate your workspace with `ctf challenge validate identity-session-06`.
