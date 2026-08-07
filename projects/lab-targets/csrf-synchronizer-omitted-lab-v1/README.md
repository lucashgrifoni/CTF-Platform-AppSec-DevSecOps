# csrf-synchronizer-omitted-lab-v1

Example of **missing CSRF protection** in a cookie-based session flow: the decision to authorize a mutation (e.g., POST) rests **only** on the presence of the session cookie, **ignoring** the token in the request body (synchronizer) and the cookie/field pair of the **double submit** pattern.

## Usage

- Supporting reading for challenge [`identity-session-05`](../../challenges/identity-session-05/).
- The main work stays in that challenge's `starter/`.

## Files

- `src/weakCsrfGate.js` — intentionally weak pattern for lab discussion.
