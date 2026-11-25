# inventory-oversell-check-then-act-lab-v1

Example of **inventory abuse** through a race condition: `tryReserveUnitsUnsafe` performs a non-atomic **check-then-act** — risk of **oversell** when there is no **prevention** through a transaction or a lock on the stock store.

## Usage

- Supporting reading for challenge [`business-logic-08`](../../challenges/business-logic-08/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakInventory.js` — intentionally weak pattern for lab discussion.
