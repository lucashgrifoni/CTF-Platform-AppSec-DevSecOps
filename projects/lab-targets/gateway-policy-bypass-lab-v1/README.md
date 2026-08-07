# gateway-policy-bypass-lab-v1

Minimal example of a **gateway without guardrails**: there is a hook that should apply **policies** (rate limit, JWT, path allowlist, etc.), but the decision is **always** `allow` — the *policy pack* is ignored.

## Usage

- Supporting reading for challenge [`api-security-12`](../../challenges/api-security-12/).
- The expected solution is developed in this challenge's `starter/`.

## Files

- `src/gatewayPolicyStub.js` — intentionally weak pattern for lab discussion.
