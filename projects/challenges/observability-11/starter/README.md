# Denied access is a security signal

`guard.cjs` decides whether a user may `read` or `write` a document in the lab document service. When it denies, it sends a message to the SIEM through `emit(event)`. Today that message is free text with the whole user object inside, session token included, and nobody is alerted when one user is denied again and again.

Edit `guard.cjs` so that:

- each denial emits `{ event: "authz_denied", userId, documentId, action, at }`, with `at` from `now()`;
- no session token, email or other user field reaches `emit`;
- the fifth denial for the same user within 60 seconds emits one `{ event: "authz_denied_burst", userId, ... }`, and further denials in that burst do not emit more alerts;
- allowed checks return `true` and emit nothing, and only documents and actions listed in the ACL can grant access.

Validate your workspace with `ctf challenge validate observability-11`.
