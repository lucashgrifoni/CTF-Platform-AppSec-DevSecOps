# Inventory abuse: oversell prevention

Objective: prevent **inventory** **abuse** that leads to **oversell** (selling non-existent stock) and document **prevention** with atomic operations (transaction, lock, queue).

## Reference code (lab target)

- Related target project: `projects/lab-targets/inventory-oversell-check-then-act-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- Race / **oversell** scenario and impact.
- **Prevention** design (DB, reservation idempotency, stock reconciliation).
- Regression test under simulated concurrency or stock invariants.
