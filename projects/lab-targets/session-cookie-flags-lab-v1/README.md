# session-cookie-flags-lab-v1

Minimal example of **Set-Cookie** intentionally weak: value of the session issued **without** `HttpOnly`, **without** `Secure` and **without** `SameSite` appropriate to the context — only for reading and discussion in the lab.

## Usage

- Supporting reading for the challenge [`identity-session-01`](../../challenges/identity-session-01/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/weakSetCookie.js` — intentionally weak pattern for lab discussion.
