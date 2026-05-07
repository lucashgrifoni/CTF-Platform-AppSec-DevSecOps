# csrf-missing-token-lab-v1

Minimal example of **surface CSRF**: a operation that alters state accepts input **without** token anti-CSRF, **without** validation of `Origin` / `Referer` and **without** other binding strong to the context of the user.

## Usage

- Supporting reading for the challenge [`web-monolith-05`](../../challenges/web-monolith-05/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unsafeStateChange.js` — intentionally weak pattern for lab discussion.
