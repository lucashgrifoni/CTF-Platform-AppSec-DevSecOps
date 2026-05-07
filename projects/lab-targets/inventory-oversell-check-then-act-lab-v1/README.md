# inventory-oversell-check-then-act-lab-v1

Example of **inventory abuse** per race condition: `tryReserveUnitsUnsafe` faz **check-then-act** not atomic — risk of **oversell** when not ha **prevention** with transaction or lock in the armazem of stock.

## Usage

- Supporting reading for challenge [`business-logic-08`](../../challenges/business-logic-08/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakInventory.js` — intentionally weak pattern for lab discussion.
