# Abuse case: coupon stacking

Challenge focused on business rule abuse via undue coupon stacking.

## Reference code (lab target)

- Related target project: `projects/lab-targets/coupon-stacking-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Objective

- Identify the discount rule bypass.
- Define a coupon combination limit.
- Apply defensive validation on the server.

## Expected evidence

- Abuse scenario (stacking) and impact on final price.
- Explicit blocking/limit **business rule** (discount cap, exclusivity between coupons).
- Regression test to prevent the bug from recurring.
