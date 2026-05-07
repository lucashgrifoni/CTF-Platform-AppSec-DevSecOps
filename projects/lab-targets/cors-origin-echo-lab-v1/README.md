# cors-origin-echo-lab-v1

Minimal example of **permissive CORS**: the value of `Access-Control-Allow-Origin` **echoes** the `Origin` of the order without verifying a **allowlist** fixed. Any site can therefore obtain headers that the browser treats as “trusted origin” for reading cross-origin, when combined with sensitive routes.

For the challenge, compare with allowlist explicit and rejection of origins not previewed.

## Usage

- Supporting reading for challenge [`api-security-08`](../../challenges/api-security-08/).
- The solution expected articula-if in this challenge's `starter/`.

## Files

- `src/weakCorsAllowOrigin.js` — intentionally weak pattern for lab discussion.
