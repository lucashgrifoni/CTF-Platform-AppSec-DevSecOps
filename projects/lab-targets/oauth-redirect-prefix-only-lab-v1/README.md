# oauth-redirect-prefix-only-lab-v1

Example of a **weak allowlist** in OAuth: `redirect_uri` is treated as valid when it **starts with** a configuration string (a prefix), **without** RFC 3986 parsing or exact equality against the registered entries. That can accept attacker-controlled URIs which share the prefix but are **not** in the real allowlist.

## Usage

- Supporting reading for challenge [`identity-session-08`](../../challenges/identity-session-08/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakRedirectAllowlist.js` — intentionally weak pattern for lab discussion.
