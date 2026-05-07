# Business invariants: consistency validation

Objective: ensure **business** **invariants** (e.g., totals consistent with line items and prices) with verifiable **consistency** on the server and **validation** that rejects divergent payloads.

## Reference code (lab target)

- Related target project: `projects/lab-targets/order-total-invariant-bypass-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- Explicit invariants (e.g., sum of lines = chargeable total; balances after transfer).
- Server-side **validation** policy and tests that cover client-manipulated totals.
- Hardening strategy with regression test for consistency violations.
