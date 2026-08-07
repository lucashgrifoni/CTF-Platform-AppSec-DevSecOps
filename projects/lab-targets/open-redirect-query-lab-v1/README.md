# open-redirect-query-lab-v1

Minimal example of an **open redirect**: the redirect destination is copied **directly** from a request parameter (e.g., `next`, `returnUrl`) **without** a host allowlist, scheme verification or canonicalization.

This module does **not** send HTTP responses; it only computes the target for lab discussion.

## Usage

- Supporting reading for the challenge [`web-monolith-08`](../../challenges/web-monolith-08/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unsafeRedirectTarget.js` — intentionally weak pattern for lab discussion.
