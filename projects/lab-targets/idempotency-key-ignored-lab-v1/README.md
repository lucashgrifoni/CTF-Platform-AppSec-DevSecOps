# idempotency-key-ignored-lab-v1

Minimal example of **missing idempotency**: each mutable request is treated as **unique**, same when the client resends the same **Idempotency-Key** (network unstable, double click, retries automatic).

This module **not** keeps cache of keys processed; only models the decision weak for lab discussion.

## Usage

- Supporting reading for the challenge [`api-security-07`](../../challenges/api-security-07/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/weakIdempotency.js` — intentionally weak pattern for lab discussion.
