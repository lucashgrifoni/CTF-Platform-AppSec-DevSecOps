# Staff console: who may do what

The help desk runs a small staff console API in `router.cjs`. Everyone on the team signs in to it; only admins are meant to manage accounts and read the audit trail. Your account is `u-alice`, a regular staff member.

## Step 1: find it

Send requests to the original console as `u-alice`. Write one JSON object to a file, for example:

```json
{ "method": "GET", "path": "/me" }
```

and run `ctf challenge hunt api-security-13 --input request.json`. Read `router.cjs` to see what the console offers. Somewhere there is a record that a regular account should never see; it contains a token shaped like `CTF{...}`. Submit it with `ctf challenge flag api-security-13 <token>`.

## Step 2: fix it

Edit `router.cjs` in your workspace so each function is available only to the accounts meant to use it. Regular staff must still be able to read their own profile, and admins must keep every admin function. A route nobody declared should be refused. Keep `handleRequest(store, request)` with the same inputs and response shape.

Run `ctf challenge validate api-security-13`. The request that revealed the token in step 1 is replayed against your workspace and must no longer reveal it.
