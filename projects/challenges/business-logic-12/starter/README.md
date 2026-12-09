# Tests that catch abuse, not only success

The lab bank's `transfer(balances, from, to, amountCents)` must follow these rules:

- the amount is a positive whole number of cents, at most 500,000 per transfer;
- the sender has at least that balance;
- sender and recipient are two different accounts that both exist.

`abuse-cases.json` is the test pack the team runs against every new version of `transfer`. Today it only checks that normal transfers succeed, so a version that accepted negative amounts shipped and passed.

Add cases to `abuse-cases.json` so that the pack fails on any implementation that breaks one of the rules. Each case has `balances`, `from`, `to`, `amountCents` and `expect` (`"accepted"` or `"refused"`). Every case must pass on a correct implementation, and the pack must still check that a normal transfer is accepted.

The lab runs your pack against a correct implementation and against six broken ones you cannot see.

Validate your workspace with `ctf challenge validate business-logic-12`.
