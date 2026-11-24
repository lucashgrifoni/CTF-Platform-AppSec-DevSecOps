# One attempt, one record

Every login attempt is written to the audit log by `recordLogin(log, attempt)` in `auditLog.cjs`: one line per attempt, with the username exactly as typed. The on-call monitor reads that log line by line. When it sees an admin login that succeeded from the internal network (`10.x.x.x`), it treats the admin as present, clears the pending escalation and releases a break-glass code to the active session.

You are an outside visitor on the login page. You have no password, so your attempt fails and gets logged.

## Step 1: find it

Write the username you would type to a file and run `ctf challenge hunt observability-13 --input username.txt`. The answer shows the log as the monitor reads it and what the monitor decided. The break-glass code is shaped like `CTF{...}`. Submit it with `ctf challenge flag observability-13 <token>`.

## Step 2: fix it

Edit `auditLog.cjs` so that one attempt always produces exactly one record, whatever the username contains, and no character in it can hide or rewrite part of the line. Ordinary usernames, accented ones included, must stay readable, and successful logins must still be recorded. Keep the function name and its parameters.

Run `ctf challenge validate observability-13`. The username that revealed the code in step 1 is replayed against your workspace and must no longer reveal it.
