# Refund only what was paid, to whoever paid

## Root cause

The refund function only checked that the amount was positive. It ignored the amount paid, earlier refunds, the age of the order and who was asking, and it let the request choose the destination. Each missing rule is a way to turn the refund flow into a cash machine.

## Fix and rationale

The reference sums earlier refunds and refuses anything that would exceed `paidCents`. It accepts only the order's owner or a support agent, a 30-day window, safe-integer amounts, and sends money only to the original payment method. In a real system the sum and the new refund must be written in one transaction, so two parallel requests cannot both pass the check, and every refund should be recorded with its approver for audit.

## Regression checks

The lab tries an over-total refund, partial refunds that add up to more than paid, another payment method, a late request, another customer's order and invalid amounts. It then checks a full refund by the owner and a support agent refunding the rest.
