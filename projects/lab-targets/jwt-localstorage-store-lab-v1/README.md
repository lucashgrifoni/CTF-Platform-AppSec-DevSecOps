# jwt-localstorage-store-lab-v1

Example of **insecure storage** for a JWT: the access token is written to a map that **simulates** `localStorage` (the same exposure semantics towards scripts). In production this makes **exfiltration via XSS** easier; the alternatives discussed in the challenge include an **httpOnly** cookie, a **BFF**, or short-lived in-memory storage.

## Usage

- Supporting reading for challenge [`identity-session-09`](../../challenges/identity-session-09/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakJwtStorage.js` — intentionally weak pattern for lab discussion.
