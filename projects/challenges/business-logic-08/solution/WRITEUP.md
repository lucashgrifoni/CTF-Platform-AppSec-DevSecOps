# A limited drop sells each unit once

## Root cause

`reserve()` checked the stock but did not take it, so every cart that arrived before the first confirmation saw the same last unit. `confirm()` subtracted without checking that the hold was still valid or not already confirmed, holds never expired, and the quantity was never validated.

## Fix and rationale

The reference takes units at reservation, gives a hold a single state (`held`, `sold`, `cancelled`, `expired`), and allows each transition only from `held`. Expired holds release their units before any read, so abandoned carts return stock without a background job. With a database, the decrement must be a conditional update (`stock = stock - qty WHERE stock >= qty`) so parallel requests cannot both pass.

## Regression checks

The lab tries two carts for the last unit, a double confirm, negative and fractional quantities, a late confirm and a cancel after sale, then checks that expiry and cancellation return the units.
