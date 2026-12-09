# Tests that catch abuse, not only success

## Root cause

The pack only had happy-path cases. Any implementation that accepts every transfer passes them, so a regression that dropped a validation rule could ship green.

## Fix and rationale

The reference adds one refusal case per rule, each at the edge of the rule: a negative and a zero amount, half a cent, one cent more than the balance, a transfer to oneself, an unknown recipient and one cent over the transfer limit. A good abuse case passes on correct code and fails on code missing exactly one rule. This is the idea behind mutation testing: the lab measures the pack by the broken versions it catches.

## Regression checks

The lab runs the pack against the correct implementation (every case must pass) and against six mutants, each missing one rule (each must be caught), and checks that the pack still covers a normal transfer.
