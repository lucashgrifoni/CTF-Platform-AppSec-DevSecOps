# An order adds up before it is charged

## Root cause

The final check trusted the totals that earlier steps computed. A rounding bug, a promotion service returning a discount larger than the cart, or a tampered request with a negative line could all produce an amount the business never agreed to, and "total is positive" accepted them.

## Fix and rationale

The reference recomputes everything it can from the lines: subtotal, taxable amount, tax and total, with integer cents and one rounding rule. It rejects negative or fractional quantities, negative prices, mixed currencies and a discount above the subtotal. Invariants checked at the boundary where money moves catch errors from every upstream service at once.

## Regression checks

The lab changes one field of a consistent order at a time (total, subtotal, discount, a negative line, currency, tax) and expects a refusal, then checks two consistent orders.
