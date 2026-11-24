# Preferences that change more than preferences

The account API lets each user update their own preferences with `PATCH /me/preferences`. The body is a JSON object merged into the saved preferences, so a client can change one nested field (for example `{"notifications": {"sms": true}}`) without resending the rest. The code is in `preferences.cjs`. Your account is `u-alice`, a regular account with no special permissions.

## Step 1: find it

Write a request body to a file and run `ctf challenge hunt api-security-14 --input body.json`. The answer shows the saved preferences and what `GET /audit-log` returns to you right after. The audit log holds a passphrase shaped like `CTF{...}` that regular accounts must never see. Submit it with `ctf challenge flag api-security-14 <token>`.

## Step 2: fix it

Edit `preferences.cjs` so a preferences update can only change that account's preferences, and the audit check only trusts a permission set on the account itself. Top-level and nested preference updates must keep working, and an account that really has the audit permission must still read the log. Keep both function names and their parameters.

Run `ctf challenge validate api-security-14`. The body that revealed the passphrase in step 1 is replayed against your workspace and must no longer reveal it.
