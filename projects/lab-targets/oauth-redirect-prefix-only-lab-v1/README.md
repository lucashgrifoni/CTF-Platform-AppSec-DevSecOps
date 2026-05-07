# oauth-redirect-prefix-only-lab-v1

Example of **allowlist weak** in OAuth: `redirect_uri` is treated as valid when **comeca with** a string of configuration (prefixed), **without** parsing RFC 3986 or igualdade exact with inputs logged. That can acceptsr URIs of attacker that partilham the prefixed but **not** are in the allowlist real.

## Usage

- Supporting reading for challenge [`identity-session-08`](../../challenges/identity-session-08/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakRedirectAllowlist.js` — intentionally weak pattern for lab discussion.
