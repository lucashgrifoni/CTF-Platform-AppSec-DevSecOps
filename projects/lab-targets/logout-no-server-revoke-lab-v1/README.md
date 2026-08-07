# logout-no-server-revoke-lab-v1

Example of **incomplete logout**: the flow simulates only **client-side cleanup** (session cookie / visible access token). The **refresh token** stays recorded as issued in the server-side store — **without** revocation — which allows **zombie sessions** if the refresh token has been exfiltrated.

## Usage

- Supporting reading for challenge [`identity-session-04`](../../challenges/identity-session-04/).
- The expected solution comes together in this challenge's `starter/`.

## Files

- `src/weakLogout.js` — intentionally weak pattern for lab discussion.
