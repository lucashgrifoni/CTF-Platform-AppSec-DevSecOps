# session-fixation-no-rotate-lab-v1

Minimal example of **session fixation**: after the credentials are validated, the server does **not** issue a **new** session identifier — it reuses the `sessionId` that was already present before authentication.

## Usage

- Supporting reading for the challenge [`identity-session-02`](../../challenges/identity-session-02/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/weakLoginSession.js` — intentionally weak pattern for lab discussion.
