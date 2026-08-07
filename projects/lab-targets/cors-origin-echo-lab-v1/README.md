# cors-origin-echo-lab-v1

Minimal example of **permissive CORS**: the `Access-Control-Allow-Origin` value **echoes** the request's `Origin` without checking it against a fixed **allowlist**. Any site can therefore obtain headers that the browser treats as a “trusted origin” for cross-origin reads, which matters when it is combined with sensitive routes.

For the challenge, compare this with an explicit allowlist and the rejection of origins that were not anticipated.

## Usage

- Supporting reading for challenge [`api-security-08`](../../challenges/api-security-08/).
- The expected solution is worked out in this challenge's `starter/`.

## Files

- `src/weakCorsAllowOrigin.js` — intentionally weak pattern for lab discussion.
