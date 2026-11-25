# Renew the session at sign-in

A sign-in review found that a guest session can survive authentication. Edit `session.cjs`. The function builds a transition record for a fictional session store. Its inputs are the previous guest ID (or null), the credential verdict, and the ID reserved by a trusted issuer (or null). All IDs in this exercise are nonempty strings.

On success, return `{ ok: true, sessionId, retire }`: use the reserved ID and name the previous ID to retire, or null for a first sign-in. Return exactly `{ ok: false }` when credentials are refused or there is no distinct, usable replacement. The function only describes the transition. Keep it deterministic and leave issuance and storage to the caller.

Validate your workspace with `ctf challenge validate identity-session-02`.
