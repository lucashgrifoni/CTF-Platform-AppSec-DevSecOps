# Plans grant the features they sell

## Root cause

`account.plan >= needed` compares strings alphabetically: `"pro" >= "enterprise"` is true because "p" comes after "e", and so is any invented plan such as `"zzz"`. The function also ignored `status` and `trialEndsAt`, so suspended accounts and expired trials kept their access. Looking features up on a plain object let names like `constructor` resolve to inherited values.

## Fix and rationale

The reference ranks the known plans in a `Map` and compares numbers. An unknown plan or feature has no rank and is denied. The account must be `active`, and once a trial ends the account is treated as `free`. On a real server the plan and status come from the billing system, never from the client.

## Regression checks

The lab checks a pro account on enterprise features, invented and miscased plan names, an expired trial, a suspended account and inherited property names, then the normal cases: pro API access, enterprise everything, an active trial and the free plan.
