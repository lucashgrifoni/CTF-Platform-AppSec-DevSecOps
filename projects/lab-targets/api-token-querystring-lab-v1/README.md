# api-token-querystring-lab-v1

Minimal example of **poor token handling**: the session/API identifier is read **directly from the query string**, where it appears in access logs, intermediate caches, and `Referer` headers.

This module does **not** implement OAuth or verify JWTs; it only models the anti-pattern for lab discussion.

## Usage

- Supporting reading for the challenge [`api-security-04`](../../challenges/api-security-04/).
- The expected fix is in that challenge's `starter/`.

## Files

- `src/unsafeTokenFromQuery.js` — intentionally weak pattern for lab discussion.
