# request-log-no-redaction-lab-v1

Minimal example of **insecure logging**: the object of the order (including authentication fields and body) is **serialized in full** for purposes of observability, **without** redaction policy.

## Usage

- Supporting reading for challenge [`api-security-10`](../../challenges/api-security-10/).
- The solution expected articula-if in this challenge's `starter/`.

## Files

- `src/unsafeRequestLog.js` — intentionally weak pattern for lab discussion.
