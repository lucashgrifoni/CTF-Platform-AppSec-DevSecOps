# auth-audit-leaks-pii-lab-v1

Example of a **dangerous audit trail**: each entry includes **direct identifiers** and, on login failures, the **password attempt** in clear. This violates PII minimization, aggravates **log leakage**, and generates **operational noise** (false positives in SIEM if poorly correlated).

## Usage

- Supporting reading for challenge [`identity-session-10`](../../challenges/identity-session-10/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakAuthAuditLog.js` — intentionally weak pattern for lab discussion.
