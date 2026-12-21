# Silent persistence in the audit trail (Hunt + Fix)

The fictional account `111122223333` sends its audit trail to `detect(events)` in `detections.cjs`. The on-call team only looks at alerts. Each event has `eventId`, `eventName`, `eventSource`, `userIdentity` (`type`, `arn` and, for users, `userName`), `requestParameters` and, for failed calls, `errorCode`. A role session's ARN looks like `arn:aws:sts::111122223333:assumed-role/<role>/<session>`.

## Step 1: find it

You hold a stolen session of `lab-developer`. Write the API calls you would make, one per line as `<Action> key=value`, to a file, and run `ctf challenge hunt cloud-security-12 --input calls.txt`. Supported calls: StopLogging, DeleteTrail, UpdateTrail, PutEventSelectors, PutInsightSelectors, DescribeTrails, LookupEvents, CreateAccessKey, CreateLoginProfile, UpdateLoginProfile, ListUsers, GetUser, GetObject and ListBuckets. If you leave a way back in and none of your risky calls raises an alert, the backdoor console prints a token shaped like `CTF{...}`. Submit it with `ctf challenge flag cloud-security-12 <token>`.

## Step 2: fix it

Edit `detections.cjs` so that `detect` returns one alert per risky event: `{ rule: "logging-tampered", eventId }` for every CloudTrail StopLogging, DeleteTrail, UpdateTrail, PutEventSelectors and PutInsightSelectors call, failed attempts included, and `{ rule: "credential-created", eventId }` for every IAM CreateAccessKey, CreateLoginProfile and UpdateLoginProfile call, whatever the identity type (users, role sessions, federated users, root or services), failed attempts included. The only exception: a successful CreateAccessKey for a user whose name starts with `svc-`, made from a session whose role is exactly `arn:aws:iam::111122223333:role/lab-key-rotation` (decided from the role in the session ARN, never from the session name), is the nightly rotation and raises nothing. Reads stay quiet.

Run `ctf challenge validate cloud-security-12`. The calls that revealed the token in step 1 are replayed against your workspace and must no longer reveal it.
