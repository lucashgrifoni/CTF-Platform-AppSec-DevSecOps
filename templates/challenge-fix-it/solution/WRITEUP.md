# Practice scores

## Root cause

Checking only the JavaScript type admits negative, fractional and out-of-range numbers.

## Fix and rationale

The reference implementation in `fixed/score.cjs` uses `Number.isInteger` and
inclusive lower and upper bounds. Together these checks admit exactly the eleven
whole-number scores that a round can award. Text that looks like a number stays invalid.

## Regression checks

Run the lab cases after a scoring change. Keep examples on both sides of the bounds,
a fraction, numeric text and valid scores at the endpoints and in the middle.
