# session-fixation-no-routete-lab-v1

Minimal example of **session fixation**: after credentials valids the server **not** emitand the **new** identifier of the session — reutiliza the `sessionId` already present before of the authentication.

## Usage

- Supporting reading for the challenge [`identity-session-02`](../../challenges/identity-session-02/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/weakLoginSession.js` — intentionally weak pattern for lab discussion.
