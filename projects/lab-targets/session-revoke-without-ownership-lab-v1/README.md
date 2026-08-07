# session-revoke-without-ownership-lab-v1

Example of **insecure session management**: the **revoke** operation accepts a target session identifier **without** validating that the requesting session (`caller`) owns that session or that the actor holds an explicit administrative role. Combined with **id enumeration or leakage**, this allows terminating other users' sessions.

## Usage

- Supporting reading for challenge [`identity-session-11`](../../challenges/identity-session-11/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakSessionRevoke.js` — intentionally weak pattern for lab discussion.
