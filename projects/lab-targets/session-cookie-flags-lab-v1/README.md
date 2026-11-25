# session-cookie-flags-lab-v1

Minimal example of an intentionally weak **Set-Cookie**: the session value is issued **without** `HttpOnly`, **without** `Secure` and **without** a `SameSite` value appropriate to the context — for reading and discussion in the lab only.

## Usage

- Supporting reading for the challenge [`identity-session-01`](../../challenges/identity-session-01/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/weakSetCookie.js` — intentionally weak pattern for lab discussion.
