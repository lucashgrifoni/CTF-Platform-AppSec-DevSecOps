# api-token-querystring-lab-v1

Minimal example of **mau handling of token**: the identifier of the session/API is read **directly of the query string**, where aparece in logs of access, caches intermedailys and headers `Referer`.

This module **not** implements OAuth or verifies JWT; only models the anti-pattern for lab discussion.

## Usage

- Supporting reading for the challenge [`api-security-04`](../../challenges/api-security-04/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unsafeTokenFromQuery.js` — intentionally weak pattern for lab discussion.
