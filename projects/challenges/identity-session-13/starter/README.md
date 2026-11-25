# Reset links anyone could write

Forgotten passwords are handled by `reset.cjs`: `request(userId)` makes the token that goes into the reset email, and `confirm(userId, token)` checks it when the link is opened. You are `u-alice`, a regular account.

The lab clock is fixed. The audit page shows that Rita (`u-rita`, an admin) requested a reset link at `2026-11-24T09:00:00Z`; that email went to her inbox, not yours. You act four minutes later.

## Step 1: find it

Each hunt run takes one JSON object from a file:

- `{"request": "u-alice"}` asks for a link for your own account and shows your inbox;
- `{"account": "<id>", "token": "<token>"}` opens a reset link.

Run `ctf challenge hunt identity-session-13 --input body.json`. Read `reset.cjs`. If you get into Rita's account, her pinned note holds a value shaped like `CTF{...}`. Submit it with `ctf challenge flag identity-session-13 <token>`.

## Step 2: fix it

Edit `reset.cjs` so nobody can produce or reuse a valid link without receiving the email: a link must be impossible to guess, work only once, only for its own account, and stop working after a short time (an hour at most). A link opened a few minutes after it was sent must still work. Keep `createResetService({ now })` and both methods.

Run `ctf challenge validate identity-session-13`. The link that got you in during step 1 is replayed against your workspace and must no longer work.
