# request-log-no-redaction-lab-v1

Minimal example of **insecure logging**: the request object (including authentication fields and body) is **serialized in full** for observability purposes, with **no** redaction policy.

## Usage

- Supporting reading for challenge [`api-security-10`](../../challenges/api-security-10/).
- The expected solution is developed in this challenge's `starter/`.

## Files

- `src/unsafeRequestLog.js` — intentionally weak pattern for lab discussion.
