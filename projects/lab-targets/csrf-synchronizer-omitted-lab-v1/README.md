# csrf-synchronizer-omitted-lab-v1

Example of **missing CSRF protection** in flow with **session per cookie**: the decision to authorize a mutation (e.g., POST) is based **so** in the presence of the cookie of the session, **ignoring** token in the body (synchronizer) and the cookie/field pair of the **double submit**.

## Usage

- Supporting reading for challenge [`identity-session-05`](../../challenges/identity-session-05/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakCsrfGate.js` — intentionally weak pattern for lab discussion.
