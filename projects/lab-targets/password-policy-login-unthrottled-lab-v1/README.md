# password-policy-login-unthrottled-lab-v1

Two **intentionally weak** behaviors aligned with the challenge:

1. **Password policy** reduced to a **minimum length** (no complexity, history, or leaked-password checks).
2. **No rate limits** on the login surface: repeated failures do **not** trigger a delay or a lockout.

## Usage

- Supporting reading for challenge [`identity-session-07`](../../challenges/identity-session-07/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakPasswordAndLogin.js` — pure functions for lab discussion.
