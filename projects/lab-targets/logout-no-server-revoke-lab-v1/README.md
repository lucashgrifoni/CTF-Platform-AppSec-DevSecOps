# logout-no-server-revoke-lab-v1

Example of **incomplete logout**: the flow simulates only **cleanup from the client side** (cookies of the session / access token visible). The **refresh token** remains logged as issued in the storage of the server — **without** revocation — which allows **sessions zombie** if the refresh has been exfiltrated.

## Usage

- Supporting reading for challenge [`identity-session-04`](../../challenges/identity-session-04/).
- The solution expected articula-if in this challenge's `starter/`.

## Files

- `src/weakLogout.js` — intentionally weak pattern for lab discussion.
