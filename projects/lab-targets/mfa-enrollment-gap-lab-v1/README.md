# mfa-enrollment-gap-lab-v1

Example of **incomplete MFA enforcement**: users **without** a second factor configured can perform sensitive operations without additional proof. The flow favors *onboarding* but **brings risk forward** until a **secure fallback** exists (blocking, a grace policy, or mandatory MFA).

## Usage

- Supporting reading for challenge [`identity-session-06`](../../challenges/identity-session-06/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakMfaGate.js` — intentionally weak pattern for lab discussion.
