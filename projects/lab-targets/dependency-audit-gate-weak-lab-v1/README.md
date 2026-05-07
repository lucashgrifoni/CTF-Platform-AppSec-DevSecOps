# dependency-audit-gate-weak-lab-v1

Minimal example of **triagem weak** in cadeia of supply: a function of decision **rebaixa or ignores** severidades that deveriam block the pipeline until haver patch validdo.

This module **not** runs `npm audit` or modifies dependencies real; only models the anti-pattern for lab discussion.

## Usage

- Supporting reading for the challenge [`web-monolith-12`](../../challenges/web-monolith-12/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/weakAuditPolicy.js` — intentionally weak pattern for lab discussion.
