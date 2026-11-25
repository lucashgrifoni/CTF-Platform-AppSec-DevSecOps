# dependency-audit-gate-weak-lab-v1

Minimal example of **weak triage** in the supply chain: a decision function **downgrades or ignores** severities that should block the pipeline until a validated patch exists.

This module does **not** run `npm audit` and does not modify real dependencies; it only models the anti-pattern for lab discussion.

## Usage

- Supporting reading for the challenge [`web-monolith-12`](../../challenges/web-monolith-12/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/weakAuditPolicy.js` — intentionally weak pattern for lab discussion.
