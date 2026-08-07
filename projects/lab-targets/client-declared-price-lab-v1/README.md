# client-declared-price-lab-v1

Example of **price tampering**: `sumCartTotalUnsafe` trusts `clientDeclaredUnitPriceCents` on every line item. An attacker edits the request JSON and pays less; only **server-side validation** — the price coming from the catalog on the **server** — closes the gap.

## Usage

- Supporting reading for challenge [`business-logic-05`](../../challenges/business-logic-05/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakCheckout.js` — intentionally weak pattern for lab discussion.
