# coupon-stacking-lab-v1

Example of **abuse of rule of negocio** in checkout: `priceAfterCouponsUnsafe` accepts **varios** codes of coupon and **soma** the discounts about the subtotal **without** tecto maximum, **without** marcar coupons incompativeis and **without** imper a unique policy server-side of combination.

## Usage

- Supporting reading for challenge [`business-logic-02`](../../challenges/business-logic-02/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakPricing.js` — intentionally weak pattern for lab discussion.
