# client-declared-price-lab-v1

Example of **price tampering**: `sumCartTotalUnsafe` trusts `clientDeclaredUnitPriceCents` per linha. An attacker modifies the request JSON and pays less; only **server-side validation** (price coming from the catalog in the **server**) closes the hole.

## Usage

- Supporting reading for challenge [`business-logic-05`](../../challenges/business-logic-05/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakCheckout.js` — intentionally weak pattern for lab discussion.
