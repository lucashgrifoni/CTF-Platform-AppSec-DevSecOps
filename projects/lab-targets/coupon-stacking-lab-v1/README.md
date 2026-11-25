# coupon-stacking-lab-v1

Example of **business-rule abuse** in checkout: `priceAfterCouponsUnsafe` accepts **multiple** coupon codes and **sums** their discounts against the subtotal **without** a maximum cap, **without** flagging incompatible coupons and **without** enforcing a single server-side combination policy.

## Usage

- Supporting reading for challenge [`business-logic-02`](../../challenges/business-logic-02/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakPricing.js` — intentionally weak pattern for lab discussion.
