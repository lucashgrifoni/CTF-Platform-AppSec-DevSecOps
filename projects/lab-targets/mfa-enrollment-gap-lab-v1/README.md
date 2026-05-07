# mfa-enrollment-gap-lab-v1

Example of **enforcement of MFA incomplete**: users **without** second factor configured can runsr operations sensitive without prova adicional. The flow favorece *onboarding* but **adelanta** risk until existir **fallback secure** (block, grace policy, or MFA required).

## Usage

- Supporting reading for challenge [`identity-session-06`](../../challenges/identity-session-06/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakMfaGate.js` — intentionally weak pattern for lab discussion.
