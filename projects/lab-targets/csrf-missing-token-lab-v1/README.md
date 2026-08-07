# csrf-missing-token-lab-v1

Minimal example of a **CSRF surface**: a state-changing operation accepts input **without** an anti-CSRF token, **without** validating `Origin` / `Referer` and **without** any other strong binding to the user's context.

## Usage

- Supporting reading for the challenge [`web-monolith-05`](../../challenges/web-monolith-05/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unsafeStateChange.js` — intentionally weak pattern for lab discussion.
